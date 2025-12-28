from rest_framework import serializers

class SkillGapAnalysisSerializer(serializers.Serializer):
    resume_text = serializers.CharField()
    job_description = serializers.CharField() 