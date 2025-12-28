from django.urls import path
from . import views

urlpatterns = [
    path('forum/', views.ForumView.as_view(), name='forum'),
    path('reviews/', views.CompanyReviewsView.as_view(), name='company-reviews'),
]
