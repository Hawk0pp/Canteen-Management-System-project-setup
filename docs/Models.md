# Models Reference

This document contains detailed definitions and notes for the Django models
used by the `accounts` app: `MenuItem`, `Order`, and `OrderItem`.

## MenuItem

Fields:

- `id`: AutoField (primary key)
- `name`: CharField, max_length=200
- `slug`: SlugField, unique, can be auto-generated
- `description`: TextField (optional)
- `price`: DecimalField(max_digits=8, decimal_places=2)
- `image`: ImageField(upload_to='menu_images/')
- `is_available`: BooleanField(default=True)
- `created_at`: DateTimeField(auto_now_add=True)
- `updated_at`: DateTimeField(auto_now=True)

Notes:
- Implement `save()` to auto-generate `slug` from `name` if blank.
- Add a `get_absolute_url()` that returns the item detail URL.

## Order

Fields:
- `id`: AutoField
- `token`: CharField(unique=True) — used for public tracking
- `total`: DecimalField
- `status`: CharField with choices
- `customer_name`, `customer_phone`, `customer_address` — optional contact fields
- `created_at`, `updated_at`

Notes:
- Generate a secure random `token` on save (`secrets.token_urlsafe(16)`).
- Add helper methods like `calculate_total()` that recomputes total from
  related `OrderItem`s.

## OrderItem

Fields:
- `id`: AutoField
- `order`: ForeignKey(Order)
- `menu_item`: ForeignKey(MenuItem, null=True, on_delete=SET_NULL)
- `quantity`: PositiveIntegerField
- `price_snapshot`: DecimalField

Notes:
- Store `price_snapshot` so historical order totals do not change if item price
  changes later.
- Consider adding `item_name_snapshot` for read-only display if `menu_item` is
  deleted.

## Indexes and performance
- Ensure indexes on `MenuItem.slug`, `Order.token`, and `Order.created_at`.
- For read-heavy catalogs, consider caching the menu list or using a
  materialized view for analytics.
