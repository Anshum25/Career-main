from rest_framework import serializers

class CareerGuidanceSerializer(serializers.Serializer):
    profile = serializers.CharField()
    resume = serializers.CharField()
    goals = serializers.CharField()

class SmartMatchSerializer(serializers.Serializer):
    resume = serializers.CharField()
    job_description = serializers.CharField()

class SkillGapSerializer(serializers.Serializer):
    resume_text = serializers.CharField()
    job_description = serializers.CharField()

class InterviewBotSerializer(serializers.Serializer):
    mode = serializers.ChoiceField(choices=["text", "voice", "video"])
    input = serializers.CharField()

class ResumeScoreSerializer(serializers.Serializer):
    resume = serializers.CharField()
