from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .serializers import SkillGapAnalysisSerializer
from .ai_utils import skill_gap_analysis

class SkillGapAnalysisView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = SkillGapAnalysisSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        result = skill_gap_analysis(data['resume_text'], data['job_description'])
        return Response(result) 