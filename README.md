# Canteen Management System

This repository contains a Django-based Canteen Management System used to manage menu items, take orders, and track order statuses.

## Features
- Admin interface to add/update/delete menu items
- Menu browsing and cart for customers
- Order placement and simple order tracking

## Quick Setup (Windows)
1. Clone the repository (already done locally):
   ```powershell
   git clone https://github.com/Hawk0pp/Canteen-Management-System-project-setup.git
   cd Canteen-Management-System-project-setup
   ```

2. Create and activate a Python virtual environment:
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

3. Install dependencies (create `requirements.txt` if not present):
   ```powershell
   pip install -r requirements.txt
   ```

4. Run migrations and start the development server:
   ```powershell
   python manage.py migrate
   python manage.py runserver
   ```

5. Open http://127.0.0.1:8000 in your browser.

## Contributing
- Create feature branches from `main`.
- Commit message style: short and descriptive.
- Open pull requests for review before merging.

## License
This project currently has no license file. Add one if you plan to share it.
