import tempfile
from unittest.mock import patch

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import FileSystemStorage
from django.test import SimpleTestCase


class MediaUploadPermissionsTests(SimpleTestCase):
    def test_file_upload_permissions_disabled_for_cifs_mounts(self):
        self.assertIsNone(settings.FILE_UPLOAD_PERMISSIONS)
        self.assertIsNone(settings.FILE_UPLOAD_DIRECTORY_PERMISSIONS)

    def test_filesystem_storage_save_does_not_call_chmod(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            storage = FileSystemStorage(location=tmpdir)
            with patch("django.core.files.storage.filesystem.os.chmod") as mock_chmod:
                saved_name = storage.save("media_library/test.txt", ContentFile(b"ok"))
            mock_chmod.assert_not_called()
            self.assertTrue(storage.exists(saved_name))
