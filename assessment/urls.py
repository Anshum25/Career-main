from django.urls import path
from . import views

urlpatterns = [
    path('personality-match/', views.PersonalityMatchView.as_view(), name='personality-match'),
    path('leaderboard/', views.LeaderboardView.as_view(), name='leaderboard'),
    path('badges/', views.BadgesView.as_view(), name='badges'),
]
