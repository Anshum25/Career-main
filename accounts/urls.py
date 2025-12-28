from django.urls import path
from .views import RegisterAPIView, LoginAPIView, ResumeUploadView, SeekerProfileView, AIInterviewAPIView, RecruiterProfileView, GeminiInterviewAPIView, JobPostListCreateView, JobPostDetailView, JobApplicationListByJob, JobApplicationListCreateView, JobApplicationStatusUpdateView, RecommendJobsView, ConversationListCreateView, MessageListCreateView, SimpleChatBotAPIView, AIInterviewVoiceAPIView
from .hume_tts_proxy import hume_tts_proxy

urlpatterns = [
    path('register/', RegisterAPIView.as_view(), name='register'),
    path('login/', LoginAPIView.as_view(), name='login'),
    path('seeker/upload_resume/', ResumeUploadView.as_view(), name='upload_resume'),
    path('seeker/profile/', SeekerProfileView.as_view(), name='seeker_profile'),
    path('ai-interview/', AIInterviewAPIView.as_view(), name='ai_interview'),
    path('recruiter/profile/', RecruiterProfileView.as_view(), name='recruiter_profile'),
    path('ai-gemini-interview/', GeminiInterviewAPIView.as_view(), name='ai_gemini_interview'),
    path('jobs/', JobPostListCreateView.as_view(), name='jobpost-list-create'),
    path('jobs/<int:pk>/', JobPostDetailView.as_view(), name='jobpost-detail'),
    path('jobs/<int:job_id>/applicants/', JobApplicationListByJob.as_view(), name='job-applications-by-job'),
    path('job-applications/', JobApplicationListCreateView.as_view(), name='job-application-list-create'),
    path('job-applications/<int:pk>/status/', JobApplicationStatusUpdateView.as_view(), name='job-application-status-update'),
    path('tts/hume/', hume_tts_proxy, name='hume_tts_proxy'),
]

urlpatterns += [
    path('recommend_jobs/', RecommendJobsView.as_view(), name='recommend_jobs'),
    path('chat/conversations/', ConversationListCreateView.as_view(), name='chat-conversation-list-create'),
    path('chat/conversations/<int:conversation_id>/messages/', MessageListCreateView.as_view(), name='chat-message-list-create'),
    path('chat/', SimpleChatBotAPIView.as_view(), name='simple-chat-bot'),
    path('ai-voice-interview/', AIInterviewVoiceAPIView.as_view(), name='ai_voice_interview'),
]