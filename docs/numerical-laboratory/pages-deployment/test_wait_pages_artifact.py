from unittest import TestCase, main
from unittest.mock import Mock
from urllib.error import HTTPError

from wait_pages_artifact import wait_for_artifact


class ArtifactVisibilityTest(TestCase):
    def setUp(self):
        self.item = {"id": 17, "name": "github-pages", "expired": False}
        self.visible = {"total_count": 1, "artifacts": [self.item]}
        self.empty = {"total_count": 0, "artifacts": []}
        self.pause = Mock()

    def test_visibility_after_empty_and_transient_error(self):
        unavailable = HTTPError("", 503, "", {}, None)
        get = Mock(side_effect=[self.empty, unavailable, self.visible])
        wait_for_artifact(get, 17, "github-pages", self.pause)
        self.assertEqual([call.args[0] for call in self.pause.call_args_list], [2, 4])

    def test_rejects_wrong_expired_or_ambiguous(self):
        cases = ([dict(self.item, id=18)], [dict(self.item, expired=True)], [self.item, self.item])
        for items in cases:
            get = Mock(return_value={"total_count": len(items), "artifacts": items})
            with self.assertRaises(ValueError):
                wait_for_artifact(get, 17, "github-pages", self.pause)
            get.assert_called_once_with()
        self.pause.assert_not_called()

    def test_refuses_permissions_error_and_bounds_empty_wait(self):
        get = Mock(side_effect=HTTPError("", 403, "", {}, None))
        with self.assertRaisesRegex(ValueError, "HTTP 403"):
            wait_for_artifact(get, 17, "github-pages", self.pause)
        get.assert_called_once_with()
        get = Mock(return_value=self.empty)
        with self.assertRaisesRegex(ValueError, "bounded"):
            wait_for_artifact(get, 17, "github-pages", self.pause)
        self.assertEqual(get.call_count, 5)


if __name__ == "__main__":
    main()
