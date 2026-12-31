use sqlx::{PgPool, Postgres, Transaction};

use crate::{auth::AuthUser, error::AppError};

/// Inicia una transacción limitada al rol `anon` sin claims JWT.
/// Todas las lecturas públicas pasan por las políticas RLS `TO anon`.
pub async fn begin_anon_tx(pool: &PgPool) -> Result<Transaction<'_, Postgres>, AppError> {
    let mut tx = pool.begin().await?;
    sqlx::query("set local role anon").execute(&mut *tx).await?;
    sqlx::query("select set_config('request.jwt.claims', '{}', true)")
        .execute(&mut *tx)
        .await?;
    Ok(tx)
}

/// Inicia una transacción limitada al rol `authenticated` con los claims del JWT verificado.
/// `SET LOCAL` se descarta automáticamente al hacer COMMIT o ROLLBACK, evitando fugas entre
/// peticiones en el pool de conexiones.
pub async fn begin_auth_tx<'a>(
    pool: &'a PgPool,
    user: &AuthUser,
) -> Result<Transaction<'a, Postgres>, AppError> {
    let mut tx = pool.begin().await?;
    sqlx::query("set local role authenticated")
        .execute(&mut *tx)
        .await?;
    sqlx::query("select set_config('request.jwt.claims', $1, true)")
        .bind(&user.jwt_claims_json)
        .execute(&mut *tx)
        .await?;
    Ok(tx)
}
