<!--
  Full_Documentation.md — Comprehensive documentation for the "Canteen Management System"
  This file contains detailed architecture notes, model definitions, API endpoints,
  deployment recommendations, developer guidelines, testing, CI, and operational
  runbooks to help contributors maintain and extend the project.
-->

# Canteen Management System — Full Documentation

Last updated: 2025-09-21

Table of contents
- Project Overview
- Quick Start (developer)
- Repository Layout and File Map
- Apps and Responsibilities
- Database Models (detailed)
- URL Endpoints and API Contract
- Frontend Architecture (templates, static, JS)
- Admin Panel & Management Tools
- Local Development Workflow
- Tests and Quality Assurance
- CI / CD (GitHub Actions example)
- Production Deployment Checklist
- Docker and Containerization
- Monitoring, Logging, and Backups
- Security and Secrets Management
- Performance and Scaling
- Maintenance & Operational Playbook
- Contribution Guide
- Appendix: Useful Commands and Examples

---

## Project Overview

The Canteen Management System is a Django-based web application that provides
an admin interface for canteen staff to manage menu items and a customer-facing
interface for browsing the menu, adding items to a cart, and placing orders.

Key features
- Admin CRUD for menu items (name, description, price, image, availability)
- Customer menu view with images and prices
- Cart management and client-side order creation
- Order persistence with token-based order tracking
- Simple order status page for customers and admins

Intended audience: developers, maintainers, and canteen staff (admins).

Goals of this document
- Provide a single, comprehensive reference for project structure, internals,
  and operational procedures.
- Make it easy for a new contributor to set up the project locally and start
  contributing quickly.

---

## Quick Start (developer)

This section gives a minimal sequence of commands to get the project running
locally. For a more detailed setup see "Local Development Workflow" below.

1. Clone the repository

```powershell
git clone https://github.com/Hawk0pp/Canteen-Management-System-project-setup.git
cd Canteen-Management-System-project-setup
```

2. Create and activate a Python virtual environment (Windows example)

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

3. Install dependencies

If `requirements.txt` exists:

```powershell
pip install -r requirements.txt
```

If it does not, create one (see Appendix) then install.

4. Apply database migrations and run the server

```powershell
python manage.py migrate
python manage.py runserver
```

5. Open the site in your browser

```
http://127.0.0.1:8000/
```

6. Create an admin user (optional but recommended)

```powershell
python manage.py createsuperuser
```

---

## Repository Layout and File Map

Top-level files and directories (important ones):

- `manage.py` — Django management wrapper.
- `cms/` — Django project settings, URL routes, WSGI/ASGI plumbing.
- `accounts/` — Main app: menu, orders, admin management, templates, static.
- `home/` — Lightweight app for landing pages.
- `static/` — Global static assets (if any).
- `media/` — Uploaded user files (menu item images).
- `docs/` — Project documentation (this file and related docs).
- `.gitignore`, `README.md`, `LICENSE` — repo metadata.

Detailed structure (accounts app)

```
accounts/
  __init__.py
  admin.py
  apps.py
  forms.py
  models.py
  views.py
  urls.py
  templates/accounts/
    menu.html
    itemlist.html
    manage_menu.html
    order_status.html
  static/accounts/
    css/
      menu.css
      manage_menu.css
    js/
      script.js
    images/
      (menu images)
  migrations/
```

Notes:
- Keep templates named and organized inside `templates/accounts/` for clarity.
- Static files follow the same app-name structure which helps `collectstatic`.

---

## Apps and Responsibilities

accounts
- Models:
  - MenuItem: stores item name, price, description, image path, availability flag.
  - Order: stores total, status (new, preparing, out-for-delivery, completed),
           created_at, token for public tracking.
  - OrderItem: links MenuItem and Order with a quantity and price snapshot.
- Views:
  - Customer-facing views: menu listing, item detail (if any), cart pages.
  - Admin management views: add/edit/delete menu items, manage availability.
  - API endpoints that support AJAX (place order, toggle availability).
- Templates & static assets: CSS, JS (cart handling), page templates.

home
- Mainly static landing pages; may include a small contact form.

cms (project)
- `settings.py` contains environment-specific configuration including database
  and media/static paths. Look for `ALLOWED_HOSTS`, `DEBUG`, `DATABASES`,
  `STATIC_ROOT`, `MEDIA_ROOT`, and installed third-party apps.

---

## Database Models (detailed)

This section documents the typical models and their fields. The names below
should match what's present in `accounts/models.py`. If you change the fields,
update this doc and create a migration.

### MenuItem (example)

```python
class MenuItem(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=8, decimal_places=2)
    image = models.ImageField(upload_to='menu_images/', blank=True, null=True)
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['-created_at']
```

Notes:
- `slug` can be auto-generated on save using the item name.
- `price` uses `DecimalField` to avoid floating point errors.

### Order

```python
class Order(models.Model):
    STATUS_CHOICES = [
        ('new', 'New'),
        ('preparing', 'Preparing'),
        ('out', 'Out For Delivery'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    id = models.AutoField(primary_key=True)
    token = models.CharField(max_length=64, unique=True)  # for public tracking
    total = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    customer_name = models.CharField(max_length=200, blank=True)
    customer_phone = models.CharField(max_length=50, blank=True)
    customer_address = models.TextField(blank=True)

    def __str__(self):
        return f"Order {self.token} - {self.status}"
```

### OrderItem

```python
class OrderItem(models.Model):
    id = models.AutoField(primary_key=True)
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    menu_item = models.ForeignKey(MenuItem, on_delete=models.SET_NULL, null=True)
    quantity = models.PositiveIntegerField(default=1)
    price_snapshot = models.DecimalField(max_digits=8, decimal_places=2)

    def __str__(self):
        return f"{self.quantity} x {self.menu_item}"
```

Important considerations
- Use `on_delete=models.SET_NULL` for the `menu_item` in `OrderItem` if you
  want historical orders to remain readable if a menu item is deleted.
- Always store a `price_snapshot` in `OrderItem` to preserve historical pricing.

---

## URL Endpoints and API Contract

Below is a reference for routes commonly found in the `accounts` app. Replace
paths and parameter names to match your actual `accounts/urls.py`.

Public/customer endpoints

- `GET /menu/` — List menu items. Returns rendered template or JSON if
  requested via AJAX.
- `GET /menu/<slug>/` — Item detail (optional).
- `POST /place-order/` — Accepts JSON payload with cart items and metadata.
  Example request body:

```json
{
  "cart": [
    { "id": 1, "quantity": 2 },
    { "id": 3, "quantity": 1 }
  ],
  "customer": {
    "name": "Alice",
    "phone": "9999999999",
    "address": "Hostel 1, Room 10"
  }
}
```

Response (success):

```json
{
  "success": true,
  "token": "a1b2c3d4",
  "order_id": 123
}
```

Admin endpoints

- `GET /manage-menu/` — Editable list of menu items.
- `POST /menu/add/` — Add new menu item via form.
- `POST /menu/edit/<id>/` — Edit menu item.
- `POST /menu/delete/<id>/` — Delete menu item.
- `GET /toggle_availability/<id>/` — Toggle availability (used by inline UI).

AJAX/JSON responses
- Where the UI expects JSON (e.g., place-order), the view should validate and
  return `application/json` content type. Use Django's `JsonResponse` helper.

Authentication & CSRF
- Use Django's built-in session authentication for admin views.
- For AJAX POSTs from templates, include the CSRF token. For API endpoints
  consumed by external clients, consider token-based auth and implement
  proper authentication middleware.

---

## Frontend Architecture (templates, static, JS)

Templates
- Place templates under `accounts/templates/accounts/` and organize them by
  page (menu, manage, orders).
- Use base templates to keep layout consistent: `base.html` with blocks like
  `content`, `scripts`, and `styles`.

Static assets
- CSS files are in `accounts/static/accounts/css/`.
- JS files are in `accounts/static/accounts/js/`.
- Images for sample menu items are placed under `media/menu_images/`.

JS architecture (example `script.js`)
- Responsible for:
  - Loading menu data (if using client-side rendering) — currently the app
    serializes `menu_items` into the template using `json_script`.
  - Managing cart state in memory (and optionally in `localStorage`).
  - Sending orders to `/place-order/` endpoint with proper JSON body.

Common pitfalls and fixes
- Duplicate script includes can cause actions (e.g., placing orders) to fire
  twice — ensure each script is included only once per page.
- Always guard against missing image URLs by providing a fallback `onerror`
  handler on `img` tags.

Accessibility and UX
- Use semantic HTML where possible.
- Buttons should have accessible labels (`aria-label`) if icons are used.

---

## Admin Panel & Management Tools

Admin registration
- Register models in `accounts/admin.py` to manage `MenuItem`, `Order`,
  and `OrderItem` through Django admin.

Example admin registration

```python
from django.contrib import admin
from .models import MenuItem, Order, OrderItem

@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ("name", "price", "is_available", "created_at")
    list_filter = ("is_available",)
    search_fields = ("name",)

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("token", "status", "total", "created_at")
    list_filter = ("status",)
    readonly_fields = ("token",)

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ("order", "menu_item", "quantity", "price_snapshot")
```

Admin workflows
- Use the admin interface for bulk edits, fixing incorrect orders, and
  viewing audit trails. For high-volume setups, consider a custom admin UI
  that better matches operational needs (filtering, bulk actions).

---

## Local Development Workflow (detailed)

This section describes conventions and recommended steps for day-to-day work
on the project.

1. Branching model
- Use feature branches: `feature/<short-description>` or
  `bugfix/<issue-number>-short-desc`.
- Keep `main` protected and always merge via pull requests.

2. Environment configuration
- Keep secrets out of source control. Use `.env` files combined with
  `django-environ` or `python-decouple`.

Environment variables you should have

```
DJANGO_SECRET_KEY=...
DEBUG=True
DATABASE_URL=sqlite:///db.sqlite3
ALLOWED_HOSTS=127.0.0.1,localhost
MEDIA_ROOT=media
STATIC_ROOT=staticfiles
```

3. Running the dev server

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

4. Creating test data
- Use Django fixtures or the admin to create sample `MenuItem` entries.
- You can create a quick script `scripts/seed.py` to programmatically create
  items for development.

5. Common commands

```powershell
python manage.py makemigrations
python manage.py migrate
python manage.py test
python manage.py shell
```

6. Static files
- While developing, Django serves static files automatically. For production,
  run `collectstatic` and serve files from `STATIC_ROOT` via a web server.

```powershell
python manage.py collectstatic
```

---

## Tests and Quality Assurance

Testing provides confidence when refactoring and deploying. The project
currently includes basic tests (if `accounts/tests.py` has content). Add more
unit and integration tests as needed.

Testing recommendations
- Use `pytest` with `pytest-django` for a richer testing experience.
- Use factories (e.g., `factory_boy`) to create test data instead of fixtures.
- Mock external calls (if any) to keep tests deterministic.

Example simple test for MenuItem model

```python
from django.test import TestCase
from .models import MenuItem

class MenuItemModelTests(TestCase):
    def test_str(self):
        item = MenuItem.objects.create(name='Samosa', price='10.00')
        self.assertEqual(str(item), 'Samosa')
```

Running tests

```powershell
python manage.py test
# or with pytest
pytest
```

Coverage
- Consider adding `coverage.py` to measure test coverage. Run:

```powershell
coverage run -m pytest
coverage report
coverage html
```

---

## CI / CD (GitHub Actions example)

Add a simple workflow to run tests on every push. Example file: `.github/workflows/ci.yml`.

```yaml
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:13
        env:
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: test_db
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: 3.11
      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          pip install -r requirements.txt
      - name: Run migrations
        run: |
          python manage.py migrate
      - name: Run tests
        run: |
          pytest
```

Notes:
- Use a matrix strategy if you want to test multiple Python versions.
- Add linting steps (flake8/black) to enforce code quality.

---

## Production Deployment Checklist

Before deploying to production, complete the items below:

1. Set `DEBUG=False` and configure `ALLOWED_HOSTS`.
2. Secure your `SECRET_KEY` in environment variables (do not commit it).
3. Use PostgreSQL (recommended) or another production-grade DB instead of
   SQLite.
4. Configure a WSGI server (Gunicorn) and a reverse proxy (Nginx).
5. Collect static files: `python manage.py collectstatic`.
6. Use HTTPS via Let's Encrypt or your chosen certificate.
7. Configure logging (structured logs) and error monitoring (Sentry, etc.).
8. Set up a process supervisor (systemd) or container orchestration.

Example Gunicorn + Nginx snippet (high-level)

Gunicorn systemd unit (example)

```
[Unit]
Description=gunicorn daemon for canteen cms
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/srv/canteen
ExecStart=/srv/canteen/.venv/bin/gunicorn cms.wsgi:application \
  --bind 127.0.0.1:8000 \
  --workers 3

[Install]
WantedBy=multi-user.target
```

Minimal Nginx site config

```
server {
    listen 80;
    server_name your.domain.com;

    location = /favicon.ico { access_log off; log_not_found off; }
    location /static/ {
        alias /srv/canteen/staticfiles/;
    }
    location /media/ {
        alias /srv/canteen/media/;
    }

    location / {
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_pass http://127.0.0.1:8000;
    }
}
```

---

## Docker and Containerization

Provide a `Dockerfile` and `docker-compose.yml` to run the app in containers.

Simple `Dockerfile` (example)

```
FROM python:3.11-slim
ENV PYTHONUNBUFFERED 1
WORKDIR /app
COPY requirements.txt /app/
RUN pip install -r requirements.txt
COPY . /app
RUN python manage.py collectstatic --noinput
CMD ["gunicorn", "cms.wsgi:application", "--bind", "0.0.0.0:8000"]
```

`docker-compose.yml` (example)

```yaml
version: '3.8'
services:
  web:
    build: .
    command: gunicorn cms.wsgi:application --bind 0.0.0.0:8000
    volumes:
      - .:/app
    ports:
      - "8000:8000"
    depends_on:
      - db
  db:
    image: postgres:13
    environment:
      - POSTGRES_DB=canteen
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
```

---

## Monitoring, Logging, and Backups

Monitoring
- Use Sentry for error reporting. Add the DSN to environment variables and
  integrate `sentry-sdk` with Django.

Logging
- Configure structured logging (JSON) in `settings.py` to capture request IDs
  and timestamps. Use `logging` configuration to send logs to a centralized
  log aggregator if available.

Backups
- Schedule periodic database backups (e.g., using `pg_dump` for PostgreSQL)
  and store them in a secure object store (S3-compatible).
- Back up media files by syncing `media/` to S3 or another durable storage.

---

## Security and Secrets Management

Secrets
- Store `SECRET_KEY`, DB credentials, and third-party keys in environment
  variables or in a secret manager (AWS Secrets Manager, Azure Key Vault,
  etc.).

HTTPS
- Always use HTTPS in production. Redirect HTTP to HTTPS at the proxy level.

Rate limiting
- Add basic rate limiting to public endpoints (e.g., using `django-ratelimit`)
  to prevent abuse.

User input
- Validate and sanitize all user input. Use Django forms and model field
  validation.

---

## Performance and Scaling

Caching
- Use Redis as a cache backend (`django-redis`) for expensive queries and
  session storage.

Database
- Use read replicas for scaling reads if the workload justifies it.

Static assets
- Serve static assets via CDN or object storage (S3). Use `collectstatic` in
  CI to prepare assets.

Horizontal scaling
- Design the app to be horizontally scalable: make file uploads go to S3 and
  make session storage use Redis or database-backed sessions.

---

## Maintenance & Operational Playbook

Routine tasks
- Apply security updates to the OS and dependencies.
- Rotate credentials and audit access periodically.

Incident response
- If a production issue occurs, follow this triage checklist:
  1. Identify the scope and severity (affects all users vs some users).
  2. Check recent deploys and logs (Sentry, application logs).
  3. If necessary, roll back the last deploy.
  4. Inform stakeholders and create a post-mortem after resolution.

Database migrations
- Apply migrations in maintenance windows for production systems.
- Test migrations on a staging environment before applying to production.

---

## Contribution Guide

Contributing workflow
1. Fork the repo and create a feature branch (`feature/your-idea`).
2. Commit with clear messages. Rebase on `main` before opening a PR.
3. Open a PR and request reviews. Add a short description and testing notes.

Coding style
- Follow PEP8. Use `black` for formatting and `flake8` for linting.

Commit message style
- Use imperative mood: `Add README`, `Fix order total rounding`.

---

## Appendix: Useful Commands and Examples

General git

```powershell
git status
git add .
git commit -m "Meaningful message"
git push origin main
git branch -M main
git remote -v
```

Django common commands

```powershell
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py collectstatic
python manage.py dumpdata > fixtures/all.json
python manage.py loaddata fixtures/all.json
```

DB (Postgres example)

```bash
psql -U postgres -d canteen -c "\dt"
pg_dump -U postgres -h localhost canteen > backup.sql
```

Seeding development data (example script snippet)

```python
from accounts.models import MenuItem

def seed():
    items = [
        {"name": "Samosa", "price": 10.00},
        {"name": "Pav Bhaji", "price": 45.00},
    ]
    for it in items:
        MenuItem.objects.create(**it)

if __name__ == '__main__':
    seed()
```

Sample nginx/gunicorn restart commands

```powershell
sudo systemctl restart gunicorn
sudo systemctl restart nginx
```

---

If you want this file split into multiple pages under `docs/` (Models.md,
Deployment.md, etc.), I can split it and add a small table-of-contents index.
Additionally, I can open a PR on your repository with these docs if you'd like
review before merging.

