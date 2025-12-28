from django.urls import path
from . import views

urlpatterns = [
    path('career-path/recommend/', views.CareerPathRecommendView.as_view(), name='career-path-recommend'),
    path('resume/score/', views.ResumeScoreView.as_view(), name='resume-score'),
    path('interview/analyze/', views.InterviewAnalyzeView.as_view(), name='interview-analyze'),
    path('skills/match/', views.SkillMatchView.as_view(), name='skills-match'),
    path('auto-apply/', views.AutoApplyView.as_view(), name='auto-apply'),
    path('job-alerts/', views.JobAlertsView.as_view(), name='job-alerts'),
    path('community/insights/', views.CommunityInsightsView.as_view(), name='community-insights'),
    path('company/moderate/', views.CompanyModerateView.as_view(), name='company-moderate'),
    path('journal/next-actions/', views.JobSearchJournalView.as_view(), name='journal-next-actions'),
    path('assessment/personality-match/', views.PersonalityMatchView.as_view(), name='personality-match'),
    path('gamification/leaderboard/', views.LeaderboardView.as_view(), name='leaderboard'),
    path('gamification/badges/', views.BadgesView.as_view(), name='badges'),
]
