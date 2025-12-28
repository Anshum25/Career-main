from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model

User = get_user_model()

class SkillGapAnalysisAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='seeker', password='testpass')
        self.client.login(username='seeker', password='testpass')

    def test_skill_gap(self):
        data = {
            'resume_text': 'python django',
            'job_description': 'python django sql'
        }
        response = self.client.post('/ai/skill-gap/', data)
        self.assertEqual(response.status_code, 200)
        self.assertIn('missing_skills', response.data)
        self.assertIn('sql', response.data['missing_skills']) 