from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from drf_spectacular.utils import extend_schema
from .serializers import PersonalityMatchSerializer

class PersonalityMatchView(APIView):
    """
    AI-powered personality-career match quiz.
    POST: { "answers": [...] }
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(request=PersonalityMatchSerializer, responses={200: dict})
    def post(self, request):
        serializer = PersonalityMatchSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # Placeholder: Simulate quiz result
        return Response({
            "result": "You are best suited for Product Management or UX Design roles.",
            "score": 87
        }, status=status.HTTP_200_OK)

class LeaderboardView(APIView):
    """
    Gamified job hunt leaderboard.
    GET: List leaderboard
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        # Placeholder: Return example leaderboard
        return Response({
            "leaderboard": [
                {"user": "alice", "points": 1200},
                {"user": "bob", "points": 1100}
            ]
        }, status=status.HTTP_200_OK)

class BadgesView(APIView):
    """
    User badges and achievements.
    GET: List badges
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        # Placeholder: Return example badges
        return Response({
            "badges": [
                {"name": "Fast Applier", "description": "Applied to 10 jobs in a week!"},
                {"name": "Community Helper", "description": "Posted 5 helpful answers in the forum."}
            ]
        }, status=status.HTTP_200_OK)
