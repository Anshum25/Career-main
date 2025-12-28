from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from drf_spectacular.utils import extend_schema
from .serializers import ForumPostSerializer, CompanyReviewSerializer

class ForumView(APIView):
    """
    Job seekers community forum (threads, posts).
    GET: List threads/posts
    POST: Create new thread/post
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        # Placeholder: Return example threads/posts
        return Response({
            "threads": [
                {"id": 1, "title": "How to get into FAANG?", "posts": 12},
                {"id": 2, "title": "Remote job resources", "posts": 7}
            ]
        }, status=status.HTTP_200_OK)

    @extend_schema(request=ForumPostSerializer, responses={200: dict})
    def post(self, request):
        serializer = ForumPostSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # Placeholder: Simulate post creation
        return Response({"post": serializer.validated_data, "status": "created"}, status=status.HTTP_200_OK)

class CompanyReviewsView(APIView):
    """
    Company reviews and ratings by seekers.
    GET: List reviews
    POST: Submit review
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        # Placeholder: Return example reviews
        return Response({
            "reviews": [
                {"company_name": "Google", "rating": 5, "review": "Great culture!"},
                {"company_name": "StartupX", "rating": 4, "review": "Fast-paced, lots of learning."}
            ]
        }, status=status.HTTP_200_OK)

    @extend_schema(request=CompanyReviewSerializer, responses={200: dict})
    def post(self, request):
        serializer = CompanyReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # Placeholder: Simulate review submission
        return Response({"review": serializer.validated_data, "status": "submitted"}, status=status.HTTP_200_OK)
