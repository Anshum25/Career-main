from rest_framework import serializers

class AutoApplySerializer(serializers.Serializer):
    job_ids = serializers.ListField(child=serializers.IntegerField())

class JobAlertSerializer(serializers.Serializer):
    keywords = serializers.CharField(required=False)
    location = serializers.CharField(required=False)
    frequency = serializers.ChoiceField(choices=["daily", "weekly", "monthly"], required=False)
