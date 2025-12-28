from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from drf_spectacular.utils import extend_schema
from .serializers import AutoApplySerializer, JobAlertSerializer

class AutoApplyView(APIView):
    """
    1-click auto-apply to jobs using stored resume/profile.
    POST: { "job_ids": [1,2,3] }
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(request=AutoApplySerializer, responses={200: dict})
    def post(self, request):
        serializer = AutoApplySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # Placeholder: Simulate auto-apply success
        applied_jobs = serializer.validated_data['job_ids']
        return Response({"applied_jobs": applied_jobs, "status": "success"}, status=status.HTTP_200_OK)

class JobAlertsView(APIView):
    """
    Smart job alerts for matching jobs.
    GET: List alerts
    POST: Create/update alert preferences
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: dict})
    def get(self, request):
        # Placeholder: Return example job alerts
        return Response({
            "alerts": [
                {"keywords": "python, remote", "location": "Remote", "frequency": "daily"}
            ]
        }, status=status.HTTP_200_OK)

    @extend_schema(request=JobAlertSerializer, responses={200: dict})
    def post(self, request):
        serializer = JobAlertSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # Placeholder: Simulate saving alert preferences
        return Response({"alert": serializer.validated_data, "status": "saved"}, status=status.HTTP_200_OK)
