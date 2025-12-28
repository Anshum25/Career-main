from django.contrib.auth.models import AbstractUser
from django.db import models
from django.conf import settings

class Skill(models.Model):
    name = models.CharField(max_length=100)
    def __str__(self):
        return self.name

class User(AbstractUser):
    ROLE_CHOICES = (
        ('job_seeker', 'Job Seeker'),
        ('recruiter', 'Recruiter'),
        ('admin', 'Admin'),
    )
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    username = models.CharField(max_length=150, unique=True)
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']
    
    def __str__(self):
        return f"{self.email} ({self.role})"

class SeekerProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='seeker_profile')
    full_name = models.CharField(max_length=255)
    phone = models.CharField(max_length=20, blank=True)
    profile_photo = models.ImageField(upload_to='profile_photos/', blank=True, null=True)
    resume = models.FileField(upload_to='resumes/', blank=True, null=True)
    desired_job_title = models.CharField(max_length=255)
    experience_level = models.CharField(max_length=100)
    education = models.CharField(max_length=255)
    location_preference = models.CharField(max_length=255)
    employment_type = models.CharField(max_length=100)
    skills = models.ManyToManyField(Skill, blank=True)
    linkedin_url = models.URLField(blank=True)
    portfolio_website = models.URLField(blank=True)
    github_url = models.URLField(blank=True)
    languages_known = models.CharField(max_length=255, blank=True)
    def __str__(self):
        return self.full_name

class RecruiterProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='recruiter_profile')
    company_name = models.CharField(max_length=255, blank=True, null=True)
    company_website = models.URLField(blank=True, null=True)
    industry = models.CharField(max_length=100, blank=True, null=True)
    company_size = models.CharField(max_length=100, blank=True, null=True)
    company_location = models.CharField(max_length=255, blank=True, null=True)
    company_description = models.TextField(blank=True, null=True)
    company_logo = models.ImageField(upload_to='company_logos/', blank=True, null=True)
    def __str__(self):
        return self.company_name or ""

class JobPost(models.Model):
    JOB_TYPE_CHOICES = [
        ('full-time', 'Full-Time'),
        ('part-time', 'Part-Time'),
        ('contract', 'Contract'),
        ('freelance', 'Freelance'),
        ('internship', 'Internship'),
    ]
    
    WORK_MODE_CHOICES = [
        ('onsite', 'Onsite'),
        ('remote', 'Remote'),
        ('hybrid', 'Hybrid'),
    ]
    
    # Basic Job Details
    recruiter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='job_posts')
    title = models.CharField(max_length=255)
    company_name = models.CharField(max_length=255, blank=True, null=True)
    job_type = models.CharField(max_length=20, choices=JOB_TYPE_CHOICES, blank=True, null=True)
    work_mode = models.JSONField(default=list, blank=True)  # Store as list of work modes
    location = models.CharField(max_length=255)
    application_deadline = models.DateField(blank=True, null=True)
    salary_min = models.IntegerField(blank=True, null=True)
    salary_max = models.IntegerField(blank=True, null=True)
    
    # Skills & Requirements
    required_skills = models.JSONField(default=list, blank=True)  # Store as list of skills
    experience_required = models.CharField(max_length=255, blank=True, null=True)
    
    # Job Description
    short_intro = models.TextField(blank=True, null=True)
    key_responsibilities = models.JSONField(default=list, blank=True)  # Store as list of responsibilities
    description = models.TextField()
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.title
    
    class Meta:
        ordering = ['-created_at']

class JobApplication(models.Model):
    STATUS_CHOICES = [
        ("applied", "Applied"),
        ("shortlisted", "Shortlisted"),
        ("interview", "Interview"),
        ("rejected", "Rejected"),
        ("hired", "Hired"),
    ]
    job = models.ForeignKey(JobPost, on_delete=models.CASCADE, related_name="applications")
    seeker = models.ForeignKey(SeekerProfile, on_delete=models.CASCADE, related_name="applications")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="applied")
    applied_at = models.DateTimeField(auto_now_add=True)
    resume = models.FileField(upload_to="resumes/", blank=True, null=True)
    cover_letter = models.TextField(blank=True, null=True)
    # Snapshot fields
    seeker_full_name = models.CharField(max_length=255, blank=True)
    seeker_email = models.EmailField(blank=True)
    seeker_phone = models.CharField(max_length=20, blank=True)
    seeker_experience_level = models.CharField(max_length=100, blank=True)
    seeker_desired_job_title = models.CharField(max_length=255, blank=True)
    def __str__(self):
        return f"{self.seeker.full_name if self.seeker else ''} - {self.job.title if self.job else ''} ({self.status})"

class Conversation(models.Model):
    participants = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name='conversations')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Conversation {self.id}"

class Message(models.Model):
    MESSAGE_TYPE_CHOICES = [
        ("text", "Text"),
        ("file", "File"),
        ("system", "System"),
    ]
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages')
    content = models.TextField(blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    type = models.CharField(max_length=10, choices=MESSAGE_TYPE_CHOICES, default="text")
    file = models.FileField(upload_to="chat_files/", blank=True, null=True)

    def __str__(self):
        return f"Message {self.id} in Conversation {self.conversation.id}"

