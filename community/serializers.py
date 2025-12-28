from rest_framework import serializers

class ForumPostSerializer(serializers.Serializer):
    thread_id = serializers.IntegerField(required=False)
    title = serializers.CharField(required=False)
    content = serializers.CharField()

class CompanyReviewSerializer(serializers.Serializer):
    company_name = serializers.CharField()
    rating = serializers.IntegerField(min_value=1, max_value=5)
    review = serializers.CharField()
