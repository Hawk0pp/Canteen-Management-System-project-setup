# Deployment and Operations

This page documents steps and recommendations for deploying the Django
application to production.

## Checklist
- Use `DEBUG=False`.
- Use a production database (Postgres recommended).
- Set `ALLOWED_HOSTS` appropriately.
- Run `collectstatic` and serve static files behind Nginx.
- Configure HTTPS (Let's Encrypt or other CA).

## Example Gunicorn systemd unit
(See full file in Full_Documentation.md)

## Backups
- Schedule daily DB backups and upload to S3 or external storage.
- Ensure media files are backed up regularly.
