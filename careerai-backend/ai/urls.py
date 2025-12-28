from .views import SkillGapAnalysisView
from .views_interview import GeminiInterviewView
from django.urls import path

urlpatterns += [
    path('ai/skill-gap/', SkillGapAnalysisView.as_view(), name='ai-skill-gap'),
    path('ai-gemini-interview/', GeminiInterviewView.as_view(), name='ai-gemini-interview'),
]