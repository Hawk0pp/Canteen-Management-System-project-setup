# Development Guide

This guide covers environment setup, recommended tools, and workflows for
working on the Canteen Management System.

## Recommended tools
- Python 3.11+
- pip, virtualenv
- Git (already installed)
- VS Code or PyCharm
- PostgreSQL for staging/production

## Environment setup
1. Clone repo and create virtualenv.
2. Install dependencies.
3. Configure environment variables (see `.env.example` if present).

## Useful commands
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

## Local debugging and tips
- Use the Django debug toolbar for development (add `debug_toolbar` to
  `INSTALLED_APPS`).
- Create `scripts/seed.py` to populate dev data quickly.

## Creating migrations and tests
- Run `python manage.py makemigrations` and `python manage.py migrate`.
- Use `pytest` with `pytest-django` for testing.

## Linting and formatting
- Use `black` to format code.
- Use `flake8` to lint and enforce style.
