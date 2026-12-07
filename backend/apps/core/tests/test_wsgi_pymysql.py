import sys

from django.test import SimpleTestCase


class WsgiPyMySQLTests(SimpleTestCase):
    def test_config_wsgi_loads_and_registers_pymysql_as_mysqldb(self):
        import config.wsgi

        self.assertTrue(callable(config.wsgi.application))
        self.assertIn("MySQLdb", sys.modules)
        self.assertEqual(sys.modules["MySQLdb"].__name__, "pymysql")
