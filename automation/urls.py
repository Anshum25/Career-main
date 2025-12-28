from django.urls import path
from . import views

urlpatterns = [
    path('auto-apply/', views.AutoApplyView.as_view(), name='auto-apply'),
    path('job-alerts/', views.JobAlertsView.as_view(), name='job-alerts'),
]
