from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from .models import Notification

User = get_user_model()

class NotificationAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='testuser', password='testpass')
        self.client.login(username='testuser', password='testpass')

    def test_create_and_list_notifications(self):
        Notification.objects.create(user=self.user, message="Test", url="/", is_read=False)
        response = self.client.get('/api/notifications/')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(any(n['message'] == "Test" for n in response.data))

    def test_mark_notification_as_read(self):
        notif = Notification.objects.create(user=self.user, message="Test", url="/", is_read=False)
        response = self.client.patch(f'/api/notifications/{notif.id}/', {'is_read': True})
        self.assertEqual(response.status_code, 200)
        notif.refresh_from_db()
        self.assertTrue(notif.is_read) 