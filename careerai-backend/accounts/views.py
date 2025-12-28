from .serializers import ResumeScoreSerializer
from .models import SeekerProfile
from rest_framework import generics, permissions, status
from rest_framework.response import Response

class ResumeScoreView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ResumeScoreSerializer

    def get_object(self):
        return SeekerProfile.objects.get(user=self.request.user)

    def get(self, request, *args, **kwargs):
        profile = self.get_object()
        return Response({'score': profile.resume_score})

    def put(self, request, *args, **kwargs):
        profile = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        profile.resume_score = serializer.validated_data['score']
        profile.save()
        return Response({'score': profile.resume_score}) 