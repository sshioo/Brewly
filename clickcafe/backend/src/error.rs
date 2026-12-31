use axum::{
    http::StatusCode,
    response::{IntoResponse, Response},
    Json,
};
use serde::Serialize;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum AppError {
    #[error("{0}")]
    BadRequest(String),

    #[error("{0}")]
    Unauthorized(String),

    #[error("{0}")]
    Forbidden(String),

    #[error("{0}")]
    NotFound(String),

    #[error("{0}")]
    Conflict(String),

    #[error("Error interno del servidor")]
    Internal(#[source] anyhow_like::BoxError),
}

mod anyhow_like {
    pub type BoxError = Box<dyn std::error::Error + Send + Sync>;
}

#[derive(Serialize)]
struct ErrorBody {
    error: String,
}

impl AppError {
    pub fn internal<E>(err: E) -> Self
    where
        E: std::error::Error + Send + Sync + 'static,
    {
        tracing::error!(error = %err, "internal error");
        Self::Internal(Box::new(err))
    }
}

impl From<sqlx::Error> for AppError {
    fn from(err: sqlx::Error) -> Self {
        match &err {
            sqlx::Error::RowNotFound => Self::NotFound("Recurso no encontrado.".to_string()),
            sqlx::Error::Database(db_err) => match db_err.code().as_deref() {
                // RLS / permisos insuficientes
                Some("42501") => {
                    Self::Forbidden("No tienes permisos para realizar esta acción.".to_string())
                }
                // Violación de clave única o FK (por ejemplo, categoría con productos o cruce de venue)
                Some("23505") => {
                    Self::Conflict("Ya existe un registro con esos datos.".to_string())
                }
                Some("23503") => Self::Conflict(
                    "La referencia no es válida o el registro está en uso.".to_string(),
                ),
                // CHECK constraint o RAISE EXCEPTION en triggers de autorización
                Some("23514") => Self::BadRequest(
                    "Los datos no cumplen las validaciones requeridas.".to_string(),
                ),
                Some("P0001") => Self::Forbidden(db_err.message().to_string()),
                _ => Self::internal(err),
            },
            _ => Self::internal(err),
        }
    }
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, message) = match self {
            Self::BadRequest(msg) => (StatusCode::BAD_REQUEST, msg),
            Self::Unauthorized(msg) => (StatusCode::UNAUTHORIZED, msg),
            Self::Forbidden(msg) => (StatusCode::FORBIDDEN, msg),
            Self::NotFound(msg) => (StatusCode::NOT_FOUND, msg),
            Self::Conflict(msg) => (StatusCode::CONFLICT, msg),
            Self::Internal(_) => (
                StatusCode::INTERNAL_SERVER_ERROR,
                "Ocurrió un error interno. Intenta nuevamente.".to_string(),
            ),
        };

        (status, Json(ErrorBody { error: message })).into_response()
    }
}
