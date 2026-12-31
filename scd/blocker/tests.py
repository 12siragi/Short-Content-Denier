import uuid
from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from .models import DailyStat, Rule

class ApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("a", password="x")
        self.other = User.objects.create_user("b", password="x")
        self.client.force_authenticate(self.user)

    def put_rule(self, version, mutation_id=None, **extra):
        body = {"mutation_id": mutation_id or str(uuid.uuid4()), "version": version, "enabled": True,
                "days": [0, 1], "start": "22:00", "end": "06:00", "timezone": "Africa/Nairobi", **extra}
        return self.client.put("/api/rules/youtube/", body, format="json")

    def test_retry_is_idempotent(self):
        key = str(uuid.uuid4())
        first, second = self.put_rule(0, key), self.put_rule(0, key)
        self.assertEqual((first.status_code, second.status_code), (200, 200))
        self.assertEqual(first.data, second.data)
        self.assertEqual(Rule.objects.count(), 1)

    def test_stale_version_rejected(self):
        self.put_rule(0)
        self.assertEqual(self.put_rule(1).data["version"], 2)
        stale = self.put_rule(1, enabled=False)
        self.assertEqual(stale.status_code, 409)
        self.assertTrue(Rule.objects.get().enabled)

    def test_users_are_isolated_and_stats_never_drop(self):
        device = str(uuid.uuid4())
        self.client.post("/api/devices/", {"id": device}, format="json")
        stat = {"device_id": device, "date": "2026-12-31", "platform": "youtube", "blocks": 5}
        self.client.put("/api/stats/", stat, format="json")
        self.client.put("/api/stats/", {**stat, "blocks": 2}, format="json")
        self.assertEqual(DailyStat.objects.get().blocks, 5)
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.put("/api/stats/", stat, format="json").status_code, 404)
        self.assertEqual(self.client.post("/api/devices/", {"id": device}, format="json").status_code, 404)
        self.assertEqual(self.client.get("/api/stats/").data, [])
