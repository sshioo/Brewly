use axum::{
    extract::{Path, State},
    Json,
};

use crate::{
    db::begin_anon_tx,
    error::AppError,
    models::{is_valid_slug, CategoryRow, ProductRow, VenueDetailResponse, VenueRow},
    AppState,
};

pub async fn get_public_storefront(
    State(state): State<AppState>,
    Path(slug): Path<String>,
) -> Result<Json<VenueDetailResponse>, AppError> {
    if !is_valid_slug(&slug) {
        return Err(AppError::NotFound("Tienda no encontrada.".to_string()));
    }

    let mut tx = begin_anon_tx(&state.pool).await?;

    let venue = sqlx::query_as::<_, VenueRow>(
        r#"
        select id, slug, name, description, logo_path, hero_path, address,
               phone, email, instagram, website, timezone, currency, locale,
               open_hours, theme, is_published
        from public.venues
        where slug = $1 and is_published = true
        "#,
    )
    .bind(&slug)
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::NotFound("Tienda no encontrada.".to_string()))?;

    let categories = sqlx::query_as::<_, CategoryRow>(
        r#"
        select id, venue_id, name, description, sort_order, is_active
        from public.categories
        where venue_id = $1 and is_active = true
        order by sort_order asc, name asc
        "#,
    )
    .bind(venue.id)
    .fetch_all(&mut *tx)
    .await?;

    let products = sqlx::query_as::<_, ProductRow>(
        r#"
        select id, venue_id, category_id, name, description, price_cents,
               image_path, image_alt, is_available, sort_order
        from public.products
        where venue_id = $1 and is_available = true
        order by sort_order asc, name asc
        "#,
    )
    .bind(venue.id)
    .fetch_all(&mut *tx)
    .await?;

    tx.commit().await?;

    Ok(Json(VenueDetailResponse {
        venue,
        role: None,
        categories,
        products,
    }))
}
