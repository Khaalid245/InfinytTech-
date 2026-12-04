from unittest.mock import MagicMock, patch

from django.test import SimpleTestCase


class HealthCheckTests(SimpleTestCase):
    def test_health_check_returns_200_when_db_ok(self):
        mock_cursor = MagicMock()
        mock_cm = MagicMock()
        mock_cm.__enter__.return_value = mock_cursor
        mock_cm.__exit__.return_value = False

        with patch("apps.core.views.connection") as mock_conn:
            mock_conn.cursor.return_value = mock_cm
            response = self.client.get("/api/health/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok", "database": "ok"})

    def test_health_check_returns_503_when_db_unavailable(self):
        with patch("apps.core.views.connection") as mock_conn:
            mock_conn.cursor.side_effect = RuntimeError("db down")
            response = self.client.get("/api/health/")

        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {"status": "error", "database": "unavailable"})
