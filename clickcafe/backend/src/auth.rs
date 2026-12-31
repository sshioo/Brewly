use std::{
    sync::Arc,
    time::{Duration, Instant},
};

use axum::{
    extract::FromRequestParts,
    http::{header::AUTHORIZATION, request::Parts},
};
use jsonwebtoken::{
    decode, decode_header,
    jwk::{Jwk, JwkSet},
    Algorithm, DecodingKey, Validation,
};
use serde::{Deserialize, Serialize};
use tokio::sync::RwLock;
use uuid::Uuid;

use crate::{error::AppError, AppState};

#[derive(Clone)]
pub struct JwksCache {
    jwks_url: String,
    issuer: String,
    ttl: Duration,
    client: reqwest::Client,
    inner: Arc<RwLock<Option<CachedJwks>>>,
}

struct CachedJwks {
    fetched_at: Instant,
    keys: Vec<Jwk>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SupabaseClaims {
    pub sub: String,
    pub role: Option<String>,
    pub aud: Option<serde_json::Value>,
    pub exp: usize,
    pub iss: Option<String>,
    pub email: Option<String>,
    #[serde(default)]
    pub is_anonymous: bool,
}

/// Usuario autenticado extraído y validado criptográficamente desde el JWT de Supabase.
#[derive(Debug, Clone)]
pub struct AuthUser {
    pub user_id: Uuid,
    /// Claims JSON serializados para pasar a `request.jwt.claims` dentro de la transacción RLS.
    pub jwt_claims_json: String,
}

impl JwksCache {
    pub fn new(jwks_url: String, issuer: String, ttl: Duration) -> Self {
        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(10))
            .build()
            .expect("No se pudo crear cliente HTTP para JWKS");

        Self {
            jwks_url,
            issuer,
            ttl,
            client,
            inner: Arc::new(RwLock::new(None)),
        }
    }

    async fn fetch_keys(&self) -> Result<Vec<Jwk>, AppError> {
        let response = self
            .client
            .get(&self.jwks_url)
            .send()
            .await
            .map_err(|err| {
                tracing::error!(error = %err, "Error consultando JWKS de Supabase");
                AppError::Unauthorized("No se pudo validar la sesión.".to_string())
            })?;

        if !response.status().is_success() {
            tracing::error!(status = %response.status(), "JWKS respondió con error");
            return Err(AppError::Unauthorized(
                "No se pudo validar la sesión.".to_string(),
            ));
        }

        let jwk_set: JwkSet = response.json().await.map_err(|err| {
            tracing::error!(error = %err, "Respuesta JWKS inválida");
            AppError::Unauthorized("No se pudo validar la sesión.".to_string())
        })?;

        let mut guard = self.inner.write().await;
        *guard = Some(CachedJwks {
            fetched_at: Instant::now(),
            keys: jwk_set.keys.clone(),
        });

        Ok(jwk_set.keys)
    }

    async fn find_key(&self, kid: Option<&str>, force_refresh: bool) -> Result<Jwk, AppError> {
        if !force_refresh {
            let guard = self.inner.read().await;
            if let Some(cache) = guard.as_ref() {
                if cache.fetched_at.elapsed() < self.ttl {
                    if let Some(key) = select_jwk(&cache.keys, kid) {
                        return Ok(key);
                    }
                }
            }
        }

        let keys = self.fetch_keys().await?;
        select_jwk(&keys, kid)
            .ok_or_else(|| AppError::Unauthorized("Clave de firma no encontrada.".to_string()))
    }

    pub async fn verify_bearer(&self, token: &str) -> Result<AuthUser, AppError> {
        let header = decode_header(token)
            .map_err(|_| AppError::Unauthorized("Token de sesión inválido.".to_string()))?;

        // El proyecto clickcafe en Supabase firma tokens con ES256 vía JWKS.
        // Permitimos también RS256 por si Supabase rota a RSA en el futuro.
        if !matches!(header.alg, Algorithm::ES256 | Algorithm::RS256) {
            return Err(AppError::Unauthorized(
                "Algoritmo de firma no soportado.".to_string(),
            ));
        }

        let jwk = match self.find_key(header.kid.as_deref(), false).await {
            Ok(key) => key,
            Err(_) => self.find_key(header.kid.as_deref(), true).await?,
        };

        let decoding_key = DecodingKey::from_jwk(&jwk)
            .map_err(|_| AppError::Unauthorized("Clave pública inválida.".to_string()))?;

        let mut validation = Validation::new(header.alg);
        validation.set_issuer(&[&self.issuer]);
        validation.set_audience(&["authenticated"]);

        let token_data = decode::<SupabaseClaims>(token, &decoding_key, &validation)
            .map_err(|_| AppError::Unauthorized("Sesión inválida o expirada.".to_string()))?;

        let claims = token_data.claims;
        if claims.is_anonymous {
            return Err(AppError::Forbidden(
                "Las sesiones anónimas no pueden acceder al panel.".to_string(),
            ));
        }
        if claims.role.as_deref() != Some("authenticated") {
            return Err(AppError::Forbidden(
                "Rol de sesión no autorizado.".to_string(),
            ));
        }

        let user_id = Uuid::parse_str(&claims.sub).map_err(|_| {
            AppError::Unauthorized("Identificador de usuario inválido.".to_string())
        })?;

        let jwt_claims_json = serde_json::json!({
            "sub": user_id.to_string(),
            "role": "authenticated",
            "iss": self.issuer,
        })
        .to_string();

        Ok(AuthUser {
            user_id,
            jwt_claims_json,
        })
    }
}

fn select_jwk(keys: &[Jwk], kid: Option<&str>) -> Option<Jwk> {
    if let Some(target_kid) = kid {
        keys.iter()
            .find(|key| key.common.key_id.as_deref() == Some(target_kid))
            .cloned()
    } else {
        keys.first().cloned()
    }
}

impl FromRequestParts<AppState> for AuthUser {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let auth_header = parts
            .headers
            .get(AUTHORIZATION)
            .and_then(|value| value.to_str().ok())
            .ok_or_else(|| {
                AppError::Unauthorized("Falta el encabezado Authorization.".to_string())
            })?;

        let token = auth_header
            .strip_prefix("Bearer ")
            .map(str::trim)
            .filter(|token| !token.is_empty())
            .ok_or_else(|| {
                AppError::Unauthorized("Usa el formato Authorization: Bearer <token>.".to_string())
            })?;

        state.jwks.verify_bearer(token).await
    }
}
