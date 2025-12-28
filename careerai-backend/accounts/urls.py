from .views import ResumeScoreView
urlpatterns += [
    path('profile/resume-score/', ResumeScoreView.as_view(), name='resume-score'),
] 