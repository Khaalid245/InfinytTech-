import sys

import pymysql

# Ensure PyMySQL is registered as MySQLdb before Django loads database backends
# across all entrypoints (Gunicorn WSGI, ASGI, management commands, scripts).
if "MySQLdb" not in sys.modules:
    pymysql.install_as_MySQLdb()
