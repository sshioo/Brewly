use std::time::Duration;

#[derive(Clone, Debug)]
pub struct Config {
    pub port: u16,
    pub database_url: String,
    pub supabase_url: String,
    pub jwt_issuer: String,
    pub jwks_url: String,
    pub cors_allowed_origins: Vec<String>,
    pub jwks_cache_ttl: Duration,
}

impl Config {
    pub fn from_env() -> Result<Self, String> {
        let port = std::env::var("PORT")
            .unwrap_or_else(|_| "8080".to_string())
            .parse::<u16>()
            .map_err(|_| "PORT debe ser un número entero válido (1-65535)".to_string())?;

        let database_url = std::env::var("DATABASE_URL")
            .map_err(|_| "Falta la variable DATABASE_URL".to_string())?;

        let supabase_url = std::env::var("SUPABASE_URL")
            .map_err(|_| "Falta la variable SUPABASE_URL".to_string())?
            .trim_end_matches('/')
            .to_string();

        let jwt_issuer = format!("{supabase_url}/auth/v1");
        let jwks_url = format!("{jwt_issuer}/.well-known/jwks.json");

        let cors_allowed_origins = std::env::var("CORS_ALLOWED_ORIGINS")
            .unwrap_or_else(|_| "http://localhost:5173".to_string())
            .split(',')
            .map(|origin| origin.trim().trim_end_matches('/').to_string())
            .filter(|origin| !origin.is_empty())
            .collect();

        let jwks_cache_ttl_secs = std::env::var("JWKS_CACHE_TTL_SECONDS")
            .unwrap_or_else(|_| "600".to_string())
            .parse::<u64>()
            .unwrap_or(600);

        Ok(Self {
            port,
            database_url,
            supabase_url,
            jwt_issuer,
            jwks_url,
            cors_allowed_origins,
            jwks_cache_ttl: Duration::from_secs(jwks_cache_ttl_secs),
        })
    }
}
