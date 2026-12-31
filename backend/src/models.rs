use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct VenueRow {
    pub id: Uuid,
    pub slug: String,
    pub name: String,
    pub description: String,
    pub logo_path: Option<String>,
    pub hero_path: Option<String>,
    pub address: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub instagram: Option<String>,
    pub website: Option<String>,
    pub timezone: String,
    pub currency: String,
    pub locale: String,
    pub open_hours: Value,
    pub theme: Value,
    pub is_published: bool,
}

#[derive(Debug, Clone, Serialize, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct AdminVenueSummary {
    pub id: Uuid,
    pub slug: String,
    pub name: String,
    pub description: String,
    pub logo_path: Option<String>,
    pub hero_path: Option<String>,
    pub address: Option<String>,
    pub currency: String,
    pub locale: String,
    pub theme: Value,
    pub is_published: bool,
    pub role: String,
}

#[derive(Debug, Clone, Serialize, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct CategoryRow {
    pub id: Uuid,
    pub venue_id: Uuid,
    pub name: String,
    pub description: String,
    pub sort_order: i32,
    pub is_active: bool,
}

#[derive(Debug, Clone, Serialize, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct ProductRow {
    pub id: Uuid,
    pub venue_id: Uuid,
    pub category_id: Uuid,
    pub name: String,
    pub description: String,
    pub price_cents: i32,
    pub image_path: Option<String>,
    pub image_alt: String,
    pub is_available: bool,
    pub sort_order: i32,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VenueDetailResponse {
    #[serde(flatten)]
    pub venue: VenueRow,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub role: Option<String>,
    pub categories: Vec<CategoryRow>,
    pub products: Vec<ProductRow>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateVenueProfileRequest {
    pub name: String,
    #[serde(default)]
    pub description: String,
    pub address: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub instagram: Option<String>,
    pub website: Option<String>,
    pub currency: String,
    pub locale: String,
    #[serde(default = "default_open_hours")]
    pub open_hours: Value,
    #[serde(default = "default_theme")]
    pub theme: Value,
    pub logo_path: Option<String>,
    pub hero_path: Option<String>,
}

fn default_open_hours() -> Value {
    Value::Array(vec![])
}

fn default_theme() -> Value {
    serde_json::json!({
        "primary": "#5a3a24",
        "accent": "#c48a3a",
        "background": "#fbf8f4"
    })
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PublishVenueRequest {
    pub is_published: bool,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateCategoryRequest {
    pub name: String,
    #[serde(default)]
    pub description: String,
    #[serde(default)]
    pub sort_order: i32,
    #[serde(default = "default_true")]
    pub is_active: bool,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCategoryRequest {
    pub name: Option<String>,
    pub description: Option<String>,
    pub sort_order: Option<i32>,
    pub is_active: Option<bool>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateProductRequest {
    pub category_id: Uuid,
    pub name: String,
    #[serde(default)]
    pub description: String,
    pub price_cents: i32,
    pub image_path: Option<String>,
    #[serde(default)]
    pub image_alt: String,
    #[serde(default = "default_true")]
    pub is_available: bool,
    #[serde(default)]
    pub sort_order: i32,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateProductRequest {
    pub category_id: Option<Uuid>,
    pub name: Option<String>,
    pub description: Option<String>,
    pub price_cents: Option<i32>,
    pub image_path: Option<String>,
    #[serde(default)]
    pub clear_image: bool,
    pub image_alt: Option<String>,
    pub is_available: Option<bool>,
    pub sort_order: Option<i32>,
}

fn default_true() -> bool {
    true
}

pub fn is_valid_slug(slug: &str) -> bool {
    let len = slug.len();
    if !(3..=64).contains(&len) {
        return false;
    }
    let bytes = slug.as_bytes();
    if bytes.first() == Some(&b'-') || bytes.last() == Some(&b'-') {
        return false;
    }
    let mut prev_dash = false;
    for b in bytes {
        let valid = b.is_ascii_lowercase() || b.is_ascii_digit() || *b == b'-';
        if !valid || (*b == b'-' && prev_dash) {
            return false;
        }
        prev_dash = *b == b'-';
    }
    true
}

pub fn is_valid_currency(code: &str) -> bool {
    code.len() == 3 && code.bytes().all(|b| b.is_ascii_uppercase())
}
