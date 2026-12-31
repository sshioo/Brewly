mod auth;
mod config;
mod db;
mod error;
mod models;
mod routes;

use std::net::SocketAddr;

use axum::{
    http::{header, HeaderValue, Method},
    routing::{get, patch, post},
    Router,
};
use sqlx::{postgres::PgPoolOptions, PgPool};
use tower_http::{cors::CorsLayer, trace::TraceLayer};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

use crate::{auth::JwksCache, config::Config};

#[derive(Clone)]
pub struct AppState {
    pub pool: PgPool,
    pub jwks: JwksCache,
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let _ = dotenvy::dotenv();

    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "clickcafe_api=info,tower_http=info".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let config = Config::from_env()?;

    // Nota: en Supabase Transaction Pooler (puerto 6543), agrega ?statement_cache_capacity=0 si usas PgBouncer.
    let pool = PgPoolOptions::new()
        .max_connections(10)
        .connect(&config.database_url)
        .await?;

    let jwks = JwksCache::new(
        config.jwks_url.clone(),
        config.jwt_issuer.clone(),
        config.jwks_cache_ttl,
    );

    let state = AppState { pool, jwks };

    let allowed_origins: Vec<HeaderValue> = config
        .cors_allowed_origins
        .iter()
        .filter_map(|origin| origin.parse::<HeaderValue>().ok())
        .collect();

    let cors = CorsLayer::new()
        .allow_origin(allowed_origins)
        .allow_methods([
            Method::GET,
            Method::POST,
            Method::PATCH,
            Method::DELETE,
            Method::OPTIONS,
        ])
        .allow_headers([header::AUTHORIZATION, header::CONTENT_TYPE]);

    let app = Router::new()
        .route("/health", get(routes::health::liveness))
        .route("/health/ready", get(routes::health::readiness))
        .route(
            "/api/v1/storefronts/{slug}",
            get(routes::storefront::get_public_storefront),
        )
        .route("/api/v1/admin/venues", get(routes::admin::list_my_venues))
        .route(
            // GET recibe el slug y PATCH el UUID: Axum exige un único nombre de parámetro por ruta.
            "/api/v1/admin/venues/{id}",
            get(routes::admin::get_admin_venue_by_slug).patch(routes::admin::update_venue_profile),
        )
        .route(
            "/api/v1/admin/venues/{id}/publish",
            patch(routes::admin::set_venue_published),
        )
        .route(
            "/api/v1/admin/venues/{id}/categories",
            post(routes::admin::create_category),
        )
        .route(
            "/api/v1/admin/categories/{id}",
            patch(routes::admin::update_category).delete(routes::admin::delete_category),
        )
        .route(
            "/api/v1/admin/venues/{id}/products",
            post(routes::admin::create_product),
        )
        .route(
            "/api/v1/admin/products/{id}",
            patch(routes::admin::update_product).delete(routes::admin::delete_product),
        )
        .layer(TraceLayer::new_for_http())
        .layer(cors)
        .with_state(state);

    let addr = SocketAddr::from(([0, 0, 0, 0], config.port));
    tracing::info!(%addr, supabase_url = %config.supabase_url, "clickcafe-api escuchando");

    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await?;

    Ok(())
}

async fn shutdown_signal() {
    let _ = tokio::signal::ctrl_c().await;
    tracing::info!("apagando clickcafe-api");
}
