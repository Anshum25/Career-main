from rest_framework import serializers

class PersonalityMatchSerializer(serializers.Serializer):
    answers = serializers.ListField(child=serializers.CharField())
