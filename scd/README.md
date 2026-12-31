# Short Content Denier API

    pip install -r requirements.txt
    export DEBUG=1
    python manage.py migrate
    python manage.py createsuperuser
    python manage.py test
    python manage.py runserver

SQLite by default; set DB_NAME, DB_USER, DB_PASSWORD, DB_HOST for PostgreSQL.

Before production: set SECRET_KEY and ALLOWED_HOSTS, add admin MFA, use a shared cache
so rate limits work across processes. To roll back a detector config, publish the old
signatures with a new config_version.
