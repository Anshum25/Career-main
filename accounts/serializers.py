from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import SeekerProfile, RecruiterProfile, Skill, JobPost, JobApplication, Conversation, Message
from django.contrib.auth.password_validation import validate_password

User = get_user_model()

class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ['id', 'name']

class SeekerProfileSerializer(serializers.ModelSerializer):
    skills = SkillSerializer(many=True, required=False)
    email = serializers.SerializerMethodField()
    phone = serializers.CharField(allow_blank=True, required=False)
    profile_photo = serializers.ImageField(allow_null=True, required=False)
    resume = serializers.FileField(allow_null=True, required=False)
    class Meta:
        model = SeekerProfile
        fields = [
            'full_name', 'resume', 'desired_job_title', 'experience_level',
            'education', 'location_preference', 'employment_type', 'skills',
            'linkedin_url', 'portfolio_website', 'github_url', 'languages_known',
            'email', 'phone', 'profile_photo'
        ]

    def get_email(self, obj):
        return obj.user.email if obj.user else None

    def create(self, validated_data):
        skills_data = validated_data.pop('skills', [])
        seeker_profile = SeekerProfile.objects.create(**validated_data)
        for skill in skills_data:
            skill_obj, _ = Skill.objects.get_or_create(name=skill['name'])
            seeker_profile.skills.add(skill_obj)
        return seeker_profile

class RecruiterProfileSerializer(serializers.ModelSerializer):
    company_logo = serializers.ImageField(allow_null=True, required=False)
    class Meta:
        model = RecruiterProfile
        fields = [
            'company_name', 'company_website', 'industry',
            'company_size', 'company_location', 'company_description', 'company_logo'
        ]

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    seeker_profile = SeekerProfileSerializer(required=False)
    recruiter_profile = RecruiterProfileSerializer(required=False)

    class Meta:
        model = User
        fields = ['email', 'username', 'password', 'role', 'seeker_profile', 'recruiter_profile']

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError('A user with this email already exists.')
        return value

    def create(self, validated_data):
        role = validated_data.get('role')
        password = validated_data.pop('password')
        seeker_data = validated_data.pop('seeker_profile', None)
        recruiter_data = validated_data.pop('recruiter_profile', None)
        user = User.objects.create(**validated_data)
        user.set_password(password)
        user.save()
        if role == 'job_seeker' and seeker_data:
            skills_data = seeker_data.pop('skills', [])
            seeker_profile = SeekerProfile.objects.create(user=user, **seeker_data)
            for skill in skills_data:
                skill_obj, _ = Skill.objects.get_or_create(name=skill['name'])
                seeker_profile.skills.add(skill_obj)
        elif role == 'recruiter' and recruiter_data:
            RecruiterProfile.objects.create(user=user, **recruiter_data)
        return user 

class JobPostSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobPost
        fields = [
            'id', 'title', 'company_name', 'job_type', 'work_mode', 'location',
            'application_deadline', 'salary_min', 'salary_max', 'required_skills', 'experience_required',
            'short_intro', 'key_responsibilities', 'description',
            'created_at', 'updated_at', 'is_active'
        ]
        read_only_fields = ['recruiter', 'created_at', 'updated_at', 'id']
    
    def create(self, validated_data):
        user = self.context['request'].user
        validated_data['recruiter'] = user
        # Set company_name from recruiter profile if not provided
        if not validated_data.get('company_name'):
            recruiter_profile = getattr(user, 'recruiter_profile', None)
            if recruiter_profile and recruiter_profile.company_name:
                validated_data['company_name'] = recruiter_profile.company_name
        return super().create(validated_data) 

class JobApplicationSerializer(serializers.ModelSerializer):
    seeker_name = serializers.CharField(source='seeker.full_name', read_only=True)
    seeker_email = serializers.SerializerMethodField()
    job_title = serializers.CharField(source='job.title', read_only=True)
    seeker = serializers.PrimaryKeyRelatedField(read_only=True)
    class Meta:
        model = JobApplication
        fields = [
            'id', 'job', 'job_title', 'seeker', 'seeker_name', 'seeker_email',
            'status', 'applied_at', 'resume', 'cover_letter'
        ]
    def get_seeker_email(self, obj):
        return obj.seeker.user.email if obj.seeker and obj.seeker.user else None 

class ConversationSerializer(serializers.ModelSerializer):
    participants = UserSerializer(many=True, read_only=True)
    class Meta:
        model = Conversation
        fields = ['id', 'participants', 'created_at', 'updated_at']

class MessageSerializer(serializers.ModelSerializer):
    sender = serializers.PrimaryKeyRelatedField(read_only=True)
    file = serializers.FileField(required=False, allow_null=True)
    class Meta:
        model = Message
        fields = ['id', 'conversation', 'sender', 'content', 'timestamp', 'is_read', 'type', 'file'] 