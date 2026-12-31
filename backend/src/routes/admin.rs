use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};
use uuid::Uuid;

use crate::{
    auth::AuthUser,
    db::begin_auth_tx,
    error::AppError,
    models::{
        is_valid_currency, is_valid_slug, AdminVenueSummary, CategoryRow, CreateCategoryRequest,
        CreateProductRequest, ProductRow, PublishVenueRequest, UpdateCategoryRequest,
        UpdateProductRequest, UpdateVenueProfileRequest, VenueDetailResponse, VenueRow,
    },
    AppState,
};

pub async fn list_my_venues(
    State(state): State<AppState>,
    user: AuthUser,
) -> Result<Json<Vec<AdminVenueSummary>>, AppError> {
    let mut tx = begin_auth_tx(&state.pool, &user).await?;

    let venues = sqlx::query_as::<_, AdminVenueSummary>(
        r#"
        select v.id, v.slug, v.name, v.description, v.logo_path, v.hero_path,
               v.address, v.currency, v.locale, v.theme, v.is_published, m.role
        from public.venue_memberships m
        join public.venues v on v.id = m.venue_id
        where m.user_id = $1
        order by v.name asc
        "#,
    )
    .bind(user.user_id)
    .fetch_all(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok(Json(venues))
}

pub async fn get_admin_venue_by_slug(
    State(state): State<AppState>,
    user: AuthUser,
    Path(slug): Path<String>,
) -> Result<Json<VenueDetailResponse>, AppError> {
    if !is_valid_slug(&slug) {
        return Err(AppError::NotFound("Local no encontrado.".to_string()));
    }

    let mut tx = begin_auth_tx(&state.pool, &user).await?;

    let venue = sqlx::query_as::<_, VenueRow>(
        r#"
        select id, slug, name, description, logo_path, hero_path, address,
               phone, email, instagram, website, timezone, currency, locale,
               open_hours, theme, is_published
        from public.venues
        where slug = $1
        "#,
    )
    .bind(&slug)
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::NotFound("Local no encontrado.".to_string()))?;

    let role: String = sqlx::query_scalar(
        "select role from public.venue_memberships where venue_id = $1 and user_id = $2",
    )
    .bind(venue.id)
    .bind(user.user_id)
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::Forbidden("No tienes membresía en este local.".to_string()))?;

    let categories = sqlx::query_as::<_, CategoryRow>(
        r#"
        select id, venue_id, name, description, sort_order, is_active
        from public.categories
        where venue_id = $1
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
        where venue_id = $1
        order by sort_order asc, name asc
        "#,
    )
    .bind(venue.id)
    .fetch_all(&mut *tx)
    .await?;

    tx.commit().await?;

    Ok(Json(VenueDetailResponse {
        venue,
        role: Some(role),
        categories,
        products,
    }))
}

pub async fn update_venue_profile(
    State(state): State<AppState>,
    user: AuthUser,
    Path(venue_id): Path<Uuid>,
    Json(payload): Json<UpdateVenueProfileRequest>,
) -> Result<Json<VenueRow>, AppError> {
    let name = payload.name.trim();
    if name.is_empty() {
        return Err(AppError::BadRequest(
            "El nombre del local es obligatorio.".to_string(),
        ));
    }
    if !is_valid_currency(&payload.currency) {
        return Err(AppError::BadRequest(
            "La moneda debe tener 3 letras ISO en mayúsculas.".to_string(),
        ));
    }
    if !payload.open_hours.is_array() {
        return Err(AppError::BadRequest(
            "openHours debe ser un arreglo JSON.".to_string(),
        ));
    }
    if !payload.theme.is_object() {
        return Err(AppError::BadRequest(
            "theme debe ser un objeto JSON.".to_string(),
        ));
    }

    let mut tx = begin_auth_tx(&state.pool, &user).await?;

    let updated = sqlx::query_as::<_, VenueRow>(
        r#"
        update public.venues
        set name = $2,
            description = $3,
            address = $4,
            phone = $5,
            email = $6,
            instagram = $7,
            website = $8,
            currency = $9,
            locale = $10,
            open_hours = $11,
            theme = $12,
            logo_path = $13,
            hero_path = $14
        where id = $1
        returning id, slug, name, description, logo_path, hero_path, address,
                  phone, email, instagram, website, timezone, currency, locale,
                  open_hours, theme, is_published
        "#,
    )
    .bind(venue_id)
    .bind(name)
    .bind(payload.description.trim())
    .bind(clean_opt(payload.address))
    .bind(clean_opt(payload.phone))
    .bind(clean_opt(payload.email))
    .bind(clean_opt(payload.instagram))
    .bind(clean_opt(payload.website))
    .bind(payload.currency.trim())
    .bind(payload.locale.trim())
    .bind(payload.open_hours)
    .bind(payload.theme)
    .bind(clean_opt(payload.logo_path))
    .bind(clean_opt(payload.hero_path))
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::Forbidden("No tienes permisos para editar este local.".to_string()))?;

    tx.commit().await?;
    Ok(Json(updated))
}

pub async fn set_venue_published(
    State(state): State<AppState>,
    user: AuthUser,
    Path(venue_id): Path<Uuid>,
    Json(payload): Json<PublishVenueRequest>,
) -> Result<Json<serde_json::Value>, AppError> {
    let mut tx = begin_auth_tx(&state.pool, &user).await?;

    let updated: Option<(Uuid, bool)> = sqlx::query_as(
        "update public.venues set is_published = $2 where id = $1 returning id, is_published",
    )
    .bind(venue_id)
    .bind(payload.is_published)
    .fetch_optional(&mut *tx)
    .await?;

    let (id, is_published) = updated.ok_or_else(|| {
        AppError::Forbidden("No tienes permisos para publicar este local.".to_string())
    })?;

    tx.commit().await?;
    Ok(Json(
        serde_json::json!({ "id": id, "isPublished": is_published }),
    ))
}

pub async fn create_category(
    State(state): State<AppState>,
    user: AuthUser,
    Path(venue_id): Path<Uuid>,
    Json(payload): Json<CreateCategoryRequest>,
) -> Result<(StatusCode, Json<CategoryRow>), AppError> {
    let name = payload.name.trim();
    if name.is_empty() {
        return Err(AppError::BadRequest(
            "El nombre de la categoría es obligatorio.".to_string(),
        ));
    }

    let mut tx = begin_auth_tx(&state.pool, &user).await?;

    let row = sqlx::query_as::<_, CategoryRow>(
        r#"
        insert into public.categories (venue_id, name, description, sort_order, is_active)
        values ($1, $2, $3, $4, $5)
        returning id, venue_id, name, description, sort_order, is_active
        "#,
    )
    .bind(venue_id)
    .bind(name)
    .bind(payload.description.trim())
    .bind(payload.sort_order)
    .bind(payload.is_active)
    .fetch_one(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok((StatusCode::CREATED, Json(row)))
}

pub async fn update_category(
    State(state): State<AppState>,
    user: AuthUser,
    Path(category_id): Path<Uuid>,
    Json(payload): Json<UpdateCategoryRequest>,
) -> Result<Json<CategoryRow>, AppError> {
    if let Some(ref name) = payload.name {
        if name.trim().is_empty() {
            return Err(AppError::BadRequest(
                "El nombre de la categoría no puede estar vacío.".to_string(),
            ));
        }
    }

    let mut tx = begin_auth_tx(&state.pool, &user).await?;

    let row = sqlx::query_as::<_, CategoryRow>(
        r#"
        update public.categories
        set name = coalesce($2, name),
            description = coalesce($3, description),
            sort_order = coalesce($4, sort_order),
            is_active = coalesce($5, is_active)
        where id = $1
        returning id, venue_id, name, description, sort_order, is_active
        "#,
    )
    .bind(category_id)
    .bind(payload.name.map(|value| value.trim().to_string()))
    .bind(payload.description.map(|value| value.trim().to_string()))
    .bind(payload.sort_order)
    .bind(payload.is_active)
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| {
        AppError::Forbidden("No tienes permisos para editar esta categoría.".to_string())
    })?;

    tx.commit().await?;
    Ok(Json(row))
}

pub async fn delete_category(
    State(state): State<AppState>,
    user: AuthUser,
    Path(category_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let mut tx = begin_auth_tx(&state.pool, &user).await?;

    let deleted = sqlx::query("delete from public.categories where id = $1")
        .bind(category_id)
        .execute(&mut *tx)
        .await?;

    if deleted.rows_affected() == 0 {
        return Err(AppError::Forbidden(
            "No tienes permisos o la categoría no existe.".to_string(),
        ));
    }

    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}

pub async fn create_product(
    State(state): State<AppState>,
    user: AuthUser,
    Path(venue_id): Path<Uuid>,
    Json(payload): Json<CreateProductRequest>,
) -> Result<(StatusCode, Json<ProductRow>), AppError> {
    let name = payload.name.trim();
    if name.is_empty() {
        return Err(AppError::BadRequest(
            "El nombre del producto es obligatorio.".to_string(),
        ));
    }
    if payload.price_cents < 0 {
        return Err(AppError::BadRequest(
            "El precio no puede ser negativo.".to_string(),
        ));
    }

    let image_alt = if payload.image_alt.trim().is_empty() {
        name.to_string()
    } else {
        payload.image_alt.trim().to_string()
    };

    let mut tx = begin_auth_tx(&state.pool, &user).await?;

    let row = sqlx::query_as::<_, ProductRow>(
        r#"
        insert into public.products
          (venue_id, category_id, name, description, price_cents, image_path, image_alt, is_available, sort_order)
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        returning id, venue_id, category_id, name, description, price_cents,
                  image_path, image_alt, is_available, sort_order
        "#,
    )
    .bind(venue_id)
    .bind(payload.category_id)
    .bind(name)
    .bind(payload.description.trim())
    .bind(payload.price_cents)
    .bind(clean_opt(payload.image_path))
    .bind(image_alt)
    .bind(payload.is_available)
    .bind(payload.sort_order)
    .fetch_one(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok((StatusCode::CREATED, Json(row)))
}

pub async fn update_product(
    State(state): State<AppState>,
    user: AuthUser,
    Path(product_id): Path<Uuid>,
    Json(payload): Json<UpdateProductRequest>,
) -> Result<Json<ProductRow>, AppError> {
    if let Some(ref name) = payload.name {
        if name.trim().is_empty() {
            return Err(AppError::BadRequest(
                "El nombre del producto no puede estar vacío.".to_string(),
            ));
        }
    }
    if let Some(price_cents) = payload.price_cents {
        if price_cents < 0 {
            return Err(AppError::BadRequest(
                "El precio no puede ser negativo.".to_string(),
            ));
        }
    }

    let mut tx = begin_auth_tx(&state.pool, &user).await?;

    let row = sqlx::query_as::<_, ProductRow>(
        r#"
        update public.products
        set category_id = coalesce($2, category_id),
            name = coalesce($3, name),
            description = coalesce($4, description),
            price_cents = coalesce($5, price_cents),
            image_path = case when $6 then $7 else image_path end,
            image_alt = coalesce($8, image_alt),
            is_available = coalesce($9, is_available),
            sort_order = coalesce($10, sort_order)
        where id = $1
        returning id, venue_id, category_id, name, description, price_cents,
                  image_path, image_alt, is_available, sort_order
        "#,
    )
    .bind(product_id)
    .bind(payload.category_id)
    .bind(payload.name.map(|value| value.trim().to_string()))
    .bind(payload.description.map(|value| value.trim().to_string()))
    .bind(payload.price_cents)
    .bind(payload.image_path.is_some() || payload.clear_image)
    .bind(clean_opt(payload.image_path))
    .bind(payload.image_alt.map(|value| value.trim().to_string()))
    .bind(payload.is_available)
    .bind(payload.sort_order)
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| {
        AppError::Forbidden("No tienes permisos para editar este producto.".to_string())
    })?;

    tx.commit().await?;
    Ok(Json(row))
}

pub async fn delete_product(
    State(state): State<AppState>,
    user: AuthUser,
    Path(product_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let mut tx = begin_auth_tx(&state.pool, &user).await?;

    let deleted = sqlx::query("delete from public.products where id = $1")
        .bind(product_id)
        .execute(&mut *tx)
        .await?;

    if deleted.rows_affected() == 0 {
        return Err(AppError::Forbidden(
            "No tienes permisos o el producto no existe.".to_string(),
        ));
    }

    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}

fn clean_opt(value: Option<String>) -> Option<String> {
    value.and_then(|raw| {
        let trimmed = raw.trim().to_string();
        if trimmed.is_empty() {
            None
        } else {
            Some(trimmed)
        }
    })
}
