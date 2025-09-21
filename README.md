# Canteen Management System

Welcome to the Canteen Management System repository. This project is a
small, extendable Django application that demonstrates a typical canteen or
food-ordering workflow: menu management (admin), menu browsing (customer),
cart management, and order placement.

This README provides a detailed overview for developers and maintainers,
including setup, development workflow, deployment notes, and contribution
guidelines. If you want the long-form reference, see `docs/Full_Documentation.md`.

## Project Highlights

- Admin UI for adding, editing, and removing menu items (including image
  uploads and availability toggles).
- Customer-facing menu with images and prices.
- Lightweight cart implementation (client-side with optional persistence).
- Simple order API endpoint that persists orders and returns a tracking token.
- Organized templates and static assets for easy customization.

## Directory Layout (short)

```
cms/                   # Django project settings
accounts/              # Main app: menu, orders, admin, templates, static
home/                  # Landing pages
static/                # Global static files
media/                 # Uploaded images
docs/                  # Project documentation
README.md, LICENSE
```

## Detailed Local Setup (Windows)

1. Clone the repo and change directory:

```powershell
git clone https://github.com/Hawk0pp/Canteen-Management-System-project-setup.git
cd Canteen-Management-System-project-setup
```

2. Create a virtual environment and activate it:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

3. Install dependencies:

```powershell
pip install -r requirements.txt
# If you don't have requirements.txt, create one or install Django:
pip install django
```

4. Configure environment variables (recommended):

Create a `.env` or set environment variables for `DJANGO_SECRET_KEY`, `DEBUG`,
and `DATABASE_URL`. For development, `sqlite` works out of the box.

5. Apply database migrations and start the server:

```powershell
python manage.py migrate
python manage.py runserver
```

6. Create an admin user to manage items via the admin interface:

```powershell
python manage.py createsuperuser
```

7. Open the site:

```
http://127.0.0.1:8000/
```

## Working with the Code

- Templates are in `accounts/templates/accounts/`.
- Static assets (CSS/JS/images) are in `accounts/static/accounts/`.
- Models, views, forms, and URLs are in `accounts/`.

If you're adding features, follow this flow:

1. Create a feature branch: `git checkout -b feature/<short-desc>`
2. Implement changes; add tests where possible.
3. Run migrations locally if model changes are introduced.
4. Commit with a descriptive message and push your branch.
5. Open a pull request and request reviews.

## Testing

Run Django tests:

```powershell
python manage.py test
# or if using pytest
pytest
```

Add `pytest-django` and `factory_boy` for improved testing ergonomics.

## Linting & Formatting

Recommended tools:

- `black` for formatting: `black .`
- `flake8` for linting: `flake8 .`

Add these to CI to enforce a consistent code style.

## Deployment Notes (summary)

- Use PostgreSQL in production; configure `DATABASES` in `cms/settings.py`.
- Set `DEBUG=False` and populate `ALLOWED_HOSTS`.
- Use `collectstatic` to gather static files and serve them via Nginx or a CDN.
- Use environment variables for all secrets; do not commit them.

## Contributing

1. Fork the repository and create a feature branch.
2. Keep commits small and focused.
3. Include tests and update docs if you change behavior.
4. Open a pull request and request reviewers.

## Troubleshooting Tips

- Duplicate JS script includes can trigger duplicate events — make sure each
  script is included only once in your templates.
- If images do not show, check `MEDIA_ROOT` and `MEDIA_URL` and that the
  development server is configured to serve media in `urls.py`.

## Useful Commands (summary)

```powershell
git status
git add .
git commit -m "Meaningful message"
git push origin main
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

## Where to find full documentation

This repository includes detailed multi-page documentation under the `docs/`
directory. Start with `docs/index.md` which links to model docs, deployment
notes, and CI examples.

---

If you'd like, I can also:
- Add a `requirements.txt` file by freezing your environment.
- Add GitHub Actions workflows for CI.
- Publish `docs/` via GitHub Pages.

Feel free to tell me which of those you'd like me to add next.
