from django.urls import path
from . import views

urlpatterns = [
    path('career-guidance/', views.CareerGuidanceView.as_view(), name='career-guidance'),
    path('smart-match/', views.SmartMatchView.as_view(), name='smart-match'),
    path('skill-gap/', views.SkillGapAnalysisView.as_view(), name='skill-gap'),  # already present
    path('interview-bot/', views.InterviewBotView.as_view(), name='interview-bot'),
    path('resume-score/', views.ResumeScoreView.as_view(), name='resume-score'),
]
