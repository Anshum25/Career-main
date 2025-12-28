import google.generativeai as genai
import os
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from drf_spectacular.utils import extend_schema
from .serializers import (
    CareerGuidanceSerializer,
    SmartMatchSerializer,
    SkillGapSerializer,
    InterviewBotSerializer,
    ResumeScoreSerializer,
)

# Configure Gemini API key
# GEMINI_API_KEY = getattr(settings, 'GEMINI_API_KEY', os.getenv('GEMINI_API_KEY'))
# if not GEMINI_API_KEY:
#     raise Exception('GEMINI_API_KEY must be set in your environment or Django settings.')
# genai.configure(api_key=GEMINI_API_KEY)
# chat_model = genai.GenerativeModel("gemini-2.0-flash-001").start_chat()

class CareerGuidanceView(APIView):
    """
    AI-powered career path suggestions based on user profile, resume, and goals.
    POST: { "profile": ..., "resume": ..., "goals": ... }
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(request=CareerGuidanceSerializer, responses={200: dict})
    def post(self, request):
        gemini_api_key = getattr(settings, 'GEMINI_API_KEY', None)
        if not gemini_api_key:
            return Response({'error': 'GEMINI_API_KEY not set'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        genai.configure(api_key=gemini_api_key)
        chat_model = genai.GenerativeModel("gemini-2.0-flash-001").start_chat()
        serializer = CareerGuidanceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        prompt = f"""
        User Profile: {serializer.validated_data['profile']}
        Resume: {serializer.validated_data['resume']}
        Career Goals: {serializer.validated_data['goals']}
        Suggest a personalized career path, next steps, and skills to learn.
        """
        try:
            response = chat_model.send_message(prompt)
            ai_reply = response.text.strip()
        except Exception as e:
            ai_reply = f"Gemini API error: {e}"
        return Response({"guidance": ai_reply}, status=status.HTTP_200_OK)

class SmartMatchView(APIView):
    """
    AI/NLP-driven smart matching between user resume/profile and job description.
    POST: { "resume": ..., "job_description": ... }
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(request=SmartMatchSerializer, responses={200: dict})
    def post(self, request):
        gemini_api_key = getattr(settings, 'GEMINI_API_KEY', None)
        if not gemini_api_key:
            return Response({'error': 'GEMINI_API_KEY not set'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        genai.configure(api_key=gemini_api_key)
        chat_model = genai.GenerativeModel("gemini-2.0-flash-001").start_chat()
        serializer = SmartMatchSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        prompt = f"""
        Resume: {serializer.validated_data['resume']}
        Job Description: {serializer.validated_data['job_description']}
        Analyze and return a match score (0-100), missing skills, and a summary as a JSON object with keys match_score, missing_skills, summary.
        """
        try:
            response = chat_model.send_message(prompt)
            import json
            ai_reply = json.loads(response.text.strip())
        except Exception as e:
            ai_reply = {"error": f"Gemini API error: {e}"}
        return Response(ai_reply, status=status.HTTP_200_OK)

class SkillGapAnalysisView(APIView):
    """
    Real-time skill gap analysis between resume and job description.
    POST: { "resume_text": ..., "job_description": ... }
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(request=SkillGapSerializer, responses={200: dict})
    def post(self, request):
        gemini_api_key = getattr(settings, 'GEMINI_API_KEY', None)
        if not gemini_api_key:
            return Response({'error': 'GEMINI_API_KEY not set'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        genai.configure(api_key=gemini_api_key)
        chat_model = genai.GenerativeModel("gemini-2.0-flash-001").start_chat()
        serializer = SkillGapSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        prompt = f"""
        Resume: {serializer.validated_data['resume_text']}
        Job Description: {serializer.validated_data['job_description']}
        List matched skills and missing skills as a JSON object with keys matched_skills and missing_skills.
        """
        try:
            response = chat_model.send_message(prompt)
            import json
            ai_reply = json.loads(response.text.strip())
        except Exception as e:
            ai_reply = {"error": f"Gemini API error: {e}"}
        return Response(ai_reply, status=status.HTTP_200_OK)

class InterviewBotView(APIView):
    """
    Interactive AI interview preparation bot (text/voice/video).
    POST: { "mode": "text"|"voice"|"video", "input": ... }
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(request=InterviewBotSerializer, responses={200: dict})
    def post(self, request):
        gemini_api_key = getattr(settings, 'GEMINI_API_KEY', None)
        if not gemini_api_key:
            return Response({'error': 'GEMINI_API_KEY not set'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        genai.configure(api_key=gemini_api_key)
        chat_model = genai.GenerativeModel("gemini-2.0-flash-001").start_chat()
        serializer = InterviewBotSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        prompt = f"""
        Mode: {serializer.validated_data['mode']}
        User Input: {serializer.validated_data['input']}
        Act as an interview bot. Ask a question or give feedback as a JSON object with keys question and feedback.
        """
        try:
            response = chat_model.send_message(prompt)
            import json
            ai_reply = json.loads(response.text.strip())
        except Exception as e:
            ai_reply = {"error": f"Gemini API error: {e}"}
        return Response(ai_reply, status=status.HTTP_200_OK)

class ResumeScoreView(APIView):
    """
    AI-powered resume scoring and enhancement suggestions.
    POST: { "resume": ... }
    """
    permission_classes = [IsAuthenticated]

    @extend_schema(request=ResumeScoreSerializer, responses={200: dict})
    def post(self, request):
        gemini_api_key = getattr(settings, 'GEMINI_API_KEY', None)
        if not gemini_api_key:
            return Response({'error': 'GEMINI_API_KEY not set'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        genai.configure(api_key=gemini_api_key)
        chat_model = genai.GenerativeModel("gemini-2.0-flash-001").start_chat()
        serializer = ResumeScoreSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        prompt = f"""
        Resume: {serializer.validated_data['resume']}
        Score the resume (0-100) and give 3 tips to improve as a JSON object with keys score and tips.
        """
        try:
            response = chat_model.send_message(prompt)
            import json
            ai_reply = json.loads(response.text.strip())
        except Exception as e:
            ai_reply = {"error": f"Gemini API error: {e}"}
        return Response(ai_reply, status=status.HTTP_200_OK)
