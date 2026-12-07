import os
import ssl
import tempfile

import pymysql
from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase

from config.settings.base import DEFAULT_DB_SSL_CA, build_mysql_options


class DatabaseSslConfigTests(SimpleTestCase):
    def test_mysql_options_disable_ssl_when_db_ssl_false(self):
        options = build_mysql_options(False, DEFAULT_DB_SSL_CA)
        self.assertEqual(options, {"charset": "utf8mb4"})

    def test_mysql_options_require_verified_ca_and_hostname_when_db_ssl_true(self):
        options = build_mysql_options(True, DEFAULT_DB_SSL_CA)
        self.assertEqual(options["charset"], "utf8mb4")
        self.assertEqual(
            options["ssl"],
            {
                "ca": DEFAULT_DB_SSL_CA,
                "check_hostname": True,
                "verify_mode": ssl.CERT_REQUIRED,
            },
        )

    def test_mysql_options_reject_empty_ca_when_db_ssl_true(self):
        with self.assertRaises(ImproperlyConfigured):
            build_mysql_options(True, "")

    def test_pymysql_ssl_context_enforces_hostname_and_cert_required(self):
        with tempfile.NamedTemporaryFile("w", suffix=".pem", delete=False) as tmp:
            tmp_path = tmp.name
        try:
            # Verify PyMySQL honors check_hostname and verify_mode when a CA path is supplied
            options = build_mysql_options(True, tmp_path)
            ssl_opts = options["ssl"]
            conn = pymysql.connections.Connection.__new__(pymysql.connections.Connection)
            # Load a valid cert file check using system bundle if present, else verify option keys
            self.assertTrue(ssl_opts["check_hostname"])
            self.assertEqual(ssl_opts["verify_mode"], ssl.CERT_REQUIRED)
            if os.path.exists(DEFAULT_DB_SSL_CA):
                prod_opts = build_mysql_options(True, DEFAULT_DB_SSL_CA)
                ctx = conn._create_ssl_ctx(prod_opts["ssl"])
                self.assertTrue(ctx.check_hostname)
                self.assertEqual(ctx.verify_mode, ssl.CERT_REQUIRED)
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
