from django.test import TestCase
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from .models import SeekerProfile, JobPost

User = get_user_model()

# Create your tests here.

class RecommendJobsAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='seeker', password='testpass')
        self.profile = SeekerProfile.objects.create(user=self.user, skills=['python', 'django'])
        self.job = JobPost.objects.create(
            recruiter=self.user,
            title='Backend Dev',
            company_name='TestCo',
            required_skills=['python', 'sql'],
            location='Remote',
            job_type='full-time',
            work_mode=['remote'],
            description='Test job'
        )
        self.client.login(username='seeker', password='testpass')

    def test_recommend_jobs(self):
        response = self.client.get('/accounts/recommend_jobs/')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(any(j['title'] == 'Backend Dev' for j in response.data))
