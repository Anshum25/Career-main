from django.shortcuts import render
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import RegisterSerializer, UserSerializer, SeekerProfileSerializer, RecruiterProfileSerializer
from django.contrib.auth import get_user_model
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.generics import RetrieveUpdateAPIView, get_object_or_404
from django.conf import settings
import google.generativeai as genai
from google.cloud import speech_v1p1beta1 as speech
from pydub import AudioSegment
import tempfile
import base64
from .models import JobPost, JobApplication
from .serializers import JobPostSerializer, JobApplicationSerializer
from rest_framework import generics, permissions
from rest_framework import serializers
from django.core.mail import send_mail
import datetime
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import JobPost, SeekerProfile
from .serializers import ConversationSerializer, MessageSerializer
from .models import Conversation, Message
from gtts import gTTS
import os

User = get_user_model()

GEMINI_API_KEY = getattr(settings, 'GEMINI_API_KEY', None)
genai.configure(api_key=GEMINI_API_KEY)



class RegisterAPIView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            'user': UserSerializer(user).data,
            'message': 'User registered successfully.'
        }, status=status.HTTP_201_CREATED)

class LoginAPIView(generics.GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = UserSerializer

    def post(self, request, *args, **kwargs):
        email = request.data.get('email')
        password = request.data.get('password')
        role = request.data.get('role')
        user = authenticate(request, email=email, password=password)
        if user is not None and user.role == role:
            refresh = RefreshToken.for_user(user)
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'user': UserSerializer(user).data
            })
        return Response({'error': 'Invalid credentials or role.'}, status=status.HTTP_401_UNAUTHORIZED)

class ResumeUploadView(APIView):
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        profile = getattr(request.user, 'seeker_profile', None)
        file = request.FILES.get('resume')
        if profile and file:
            profile.resume = file
            profile.save()
            return Response({'resume': profile.resume.url}, status=status.HTTP_200_OK)
        return Response({'error': 'No file uploaded or profile not found'}, status=status.HTTP_400_BAD_REQUEST)

class SeekerProfileView(RetrieveUpdateAPIView):
    serializer_class = SeekerProfileSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def get_object(self):
        return getattr(self.request.user, 'seeker_profile', None)

class RecruiterProfileView(RetrieveUpdateAPIView):
    serializer_class = RecruiterProfileSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def get_object(self):
        return getattr(self.request.user, 'recruiter_profile', None)

class AIInterviewAPIView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, *args, **kwargs):
        user_input = request.data.get('text')
        audio_file = request.FILES.get('audio')
        transcript = None
        if audio_file:
            # Save audio to temp file
            with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_audio:
                for chunk in audio_file.chunks():
                    temp_audio.write(chunk)
                temp_audio.flush()
                temp_audio_path = temp_audio.name
            # Convert to FLAC for Google Speech
            sound = AudioSegment.from_file(temp_audio_path)
            flac_path = temp_audio_path + '.flac'
            sound.export(flac_path, format='flac')
            client = speech.SpeechClient()
            with open(flac_path, 'rb') as audio_f:
                audio_content = audio_f.read()
            audio = speech.RecognitionAudio(content=audio_content)
            config = speech.RecognitionConfig(
                encoding=speech.RecognitionConfig.AudioEncoding.FLAC,
                language_code='en-US',
            )
            response = client.recognize(config=config, audio=audio)
            transcript = ''
            for result in response.results:
                transcript += result.alternatives[0].transcript
            user_input = transcript
        if not user_input:
            return Response({'error': 'No input provided.'}, status=400)
        # Call Gemini
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-pro')
        prompt = request.data.get('prompt', '')
        conversation = [
            {"role": "system", "content": "You are a helpful AI interview coach. Ask one interview question at a time, wait for the user's answer, then give brief feedback and the next question. Keep it conversational."},
        ]
        if prompt:
            conversation.append({"role": "assistant", "content": prompt})
        conversation.append({"role": "user", "content": user_input})
        response = model.generate_content(conversation)
        ai_reply = response.text if hasattr(response, 'text') else str(response)
        return Response({
            'ai_reply': ai_reply,
            'transcript': transcript
        })

class AIInterviewVoiceAPIView(APIView):
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        print("---- AIInterviewVoiceAPIView called ----")
        # Robustly extract answer from both JSON and form data
        user_answer = request.data.get("answer")
        if user_answer is None:
            try:
                import json
                body = json.loads(request.body.decode())
                user_answer = body.get("answer")
            except Exception as e:
                print("Error parsing JSON body for answer:", e)
                user_answer = ""
        print("user_answer (text):", user_answer)
        audio_file = request.FILES.get("audio")
        print("user_answer (text):", user_answer)
        print("audio_file:", audio_file)
        transcript = None
        debug = {}
        gemini_api_key = getattr(settings, 'GEMINI_API_KEY', None)
        print("Gemini API Key:", gemini_api_key)
        if not gemini_api_key:
            print("ERROR: GEMINI_API_KEY not set")
            return Response({'error': 'GEMINI_API_KEY not set'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        import os
        os.environ['GEMINI_API_KEY'] = gemini_api_key
        import google.generativeai as genai
        genai.configure(api_key=gemini_api_key)
        if audio_file:
            print("Processing audio file for STT...")
            try:
                with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_audio:
                    for chunk in audio_file.chunks():
                        temp_audio.write(chunk)
                    temp_audio.flush()
                    temp_audio_path = temp_audio.name
                from pydub import AudioSegment
                sound = AudioSegment.from_file(temp_audio_path)
                flac_path = temp_audio_path + '.flac'
                sound.export(flac_path, format='flac')
                from google.cloud import speech_v1p1beta1 as speech
                client = speech.SpeechClient()
                with open(flac_path, 'rb') as audio_f:
                    audio_content = audio_f.read()
                audio = speech.RecognitionAudio(content=audio_content)
                config = speech.RecognitionConfig(
                    encoding=speech.RecognitionConfig.AudioEncoding.FLAC,
                    language_code='en-US',
                )
                response = client.recognize(config=config, audio=audio)
                transcript = ''
                for result in response.results:
                    transcript += result.alternatives[0].transcript
                user_answer = transcript
                debug['stt_transcript'] = transcript
                print("Transcript from STT:", transcript)
                os.remove(temp_audio_path)
                os.remove(flac_path)
            except Exception as e:
                print("STT error:", e)
                debug['stt_error'] = str(e)
        # GUARANTEED: Always echo user_answer
        if not user_answer or str(user_answer).strip() == "":
            user_answer = "[No answer provided]"

        # --- DYNAMIC AI INTERVIEWER PROMPT ---
        try:
            print("Calling Gemini with prompt...")
            chat_model = genai.GenerativeModel("gemini-2.0-flash-001").start_chat()
            prompt = f"""
You are an expert human interviewer and coach.
First, evaluate the candidate's answer for relevance, completeness, and quality.
If the answer is too short, off-topic, or weak, give the candidate specific, actionable advice on how to answer better next time (for example: suggest adding examples, being more specific, or staying on topic).
Provide your feedback in a supportive, constructive, and friendly tone.
Then, ask a new, relevant, and non-repetitive interview question.
Do not repeat previous questions.
If the interview feels complete, you may end it by saying so.
IMPORTANT: Never use asterisk (*), or any other special character (such as #, @, _, ~, |, etc.) in your response. Only use plain English letters, numbers, and standard punctuation (like . , ? !). Avoid all special formatting and symbols.
Give a brief, friendly, and constructive feedback to the candidate's answer if relevant,
then ask a new, relevant, and non-repetitive interview question.
Do not repeat previous questions.
If the interview feels complete, you may end it by saying so.
IMPORTANT: Never use asterisk (*), or any other special character (such as #, @, _, ~, |, etc.) in your response. Only use plain English letters, numbers, and standard punctuation (like . , ? !). Avoid all special formatting and symbols.
Candidate's last answer: '{user_answer}'.
"""
            print("Prompt:", prompt)
            response = chat_model.send_message(prompt)
            print("Gemini response:", response)
            ai_full = response.text.strip()
            # Try to split feedback and question (simple heuristic)
            if "?" in ai_full:
                split_idx = ai_full.rfind("?")
                next_question = ai_full[:split_idx+1].split("\n")[-1].strip()
                ai_feedback = ai_full[:split_idx+1].replace(next_question, "").strip()
                if not ai_feedback:
                    ai_feedback = None
            else:
                next_question = ai_full
                ai_feedback = None
        except Exception as e:
            print("Gemini API error:", e)
            ai_feedback = f"Error with Gemini: {e}"
            next_question = None
        done = False  # Optionally, parse Gemini response for end-of-interview
        tts_audio = self.text_to_base64(ai_feedback) if ai_feedback else None
        debug['ai_feedback'] = ai_feedback
        debug['next_question'] = next_question
        return Response({
            "user_answer": user_answer,  # Always echo back
            "ai_feedback": ai_feedback,
            "tts_audio": tts_audio,
            "next_question": next_question,
            "done": done,
            "debug": debug
        })

    def text_to_base64(self, text):
        tts = gTTS(text)
        with tempfile.NamedTemporaryFile(delete=False, suffix='.mp3') as f:
            tts.save(f.name)
            f.seek(0)
            audio_bytes = f.read()
        audio_b64 = base64.b64encode(audio_bytes).decode('utf-8')
        os.remove(f.name)
        return audio_b64

class GeminiInterviewAPIView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, *args, **kwargs):
        # Debug: log incoming data
        print("[BACKEND DEBUG] request.data:", request.data)
        print("[BACKEND DEBUG] request.POST:", request.POST)
        # Robust extraction: try all possible keys
        user_answer = (
            request.data.get("user_answer") or
            request.data.get("answer") or
            request.data.get("text") or
            request.POST.get("user_answer") or
            request.POST.get("answer") or
            request.POST.get("text")
        )
        print("[BACKEND DEBUG] Extracted user_answer:", user_answer)

        # --- DYNAMIC AI INTERVIEWER PROMPT ---
        try:
            chat_model = genai.GenerativeModel("gemini-2.0-flash-001").start_chat()
            prompt = f"""
You are an expert human interviewer and coach.
First, evaluate the candidate's answer for relevance, completeness, and quality.
If the answer is too short, off-topic, or weak, give the candidate specific, actionable advice on how to answer better next time (for example: suggest adding examples, being more specific, or staying on topic).
Provide your feedback in a supportive, constructive, and friendly tone.
Then, ask a new, relevant, and non-repetitive interview question.
Do not repeat previous questions.
If the interview feels complete, you may end it by saying so.
IMPORTANT: Never use asterisk (*), or any other special character (such as #, @, _, ~, |, etc.) in your response. Only use plain English letters, numbers, and standard punctuation (like . , ? !). Avoid all special formatting and symbols.
Give a brief, friendly, and constructive feedback to the candidate's answer if relevant,
then ask a new, relevant, and non-repetitive interview question.
Do not repeat previous questions.
If the interview feels complete, you may end it by saying so.
IMPORTANT: Never use asterisk (*), or any other special character (such as #, @, _, ~, |, etc.) in your response. Only use plain English letters, numbers, and standard punctuation (like . , ? !). Avoid all special formatting and symbols.
Candidate's last answer: '{user_answer}'.
"""
            response = chat_model.send_message(prompt)
            ai_full = response.text.strip()
            # Try to split feedback and question (simple heuristic)
            if "?" in ai_full:
                split_idx = ai_full.rfind("?")
                next_question = ai_full[:split_idx+1].split("\n")[-1].strip()
                ai_feedback = ai_full[:split_idx+1].replace(next_question, "").strip()
                if not ai_feedback:
                    ai_feedback = None
            else:
                next_question = ai_full
                ai_feedback = None
        except Exception as e:
            ai_feedback = f"Error with Gemini: {e}"
            next_question = None
        done = False  # Optionally, parse Gemini response for end-of-interview
        return Response({
            "user_answer": user_answer,
            "ai_feedback": ai_feedback,
            "next_question": next_question,
            "done": done
        })

class JobPostListCreateView(generics.ListCreateAPIView):
    queryset = JobPost.objects.all().order_by('-created_at')
    serializer_class = JobPostSerializer

    def perform_create(self, serializer):
        instance = serializer.save(recruiter=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print('[BACKEND DEBUG] JobPost serializer errors:', serializer.errors)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=201, headers=headers)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

class JobPostDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = JobPost.objects.all()
    serializer_class = JobPostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

class JobApplicationListByJob(generics.ListAPIView):
    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        job_id = self.kwargs['job_id']
        return JobApplication.objects.filter(job_id=job_id).select_related('seeker__user', 'job')

class JobApplicationListCreateView(generics.ListCreateAPIView):
    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def get_queryset(self):
        seeker_profile = getattr(self.request.user, 'seeker_profile', None)
        if seeker_profile:
            return JobApplication.objects.filter(seeker=seeker_profile)
        return JobApplication.objects.none()

    def perform_create(self, serializer):
        seeker_profile = getattr(self.request.user, 'seeker_profile', None)
        if not seeker_profile:
            raise serializers.ValidationError("Seeker profile not found")
        job = serializer.validated_data['job']
        if JobApplication.objects.filter(job=job, seeker=seeker_profile).exists():
            raise serializers.ValidationError("You have already applied to this job.")
        # Always use the resume from the user's profile
        application = serializer.save(
            seeker=seeker_profile,
            resume=seeker_profile.resume,  # Use profile resume
            seeker_full_name=seeker_profile.full_name,
            seeker_email=seeker_profile.user.email,
            seeker_phone=seeker_profile.phone,
            seeker_experience_level=seeker_profile.experience_level,
            seeker_desired_job_title=seeker_profile.desired_job_title,
        )
        return application

class JobApplicationStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk, *args, **kwargs):
        application = get_object_or_404(JobApplication, pk=pk)
        status_value = request.data.get("status")
        if status_value not in dict(JobApplication.STATUS_CHOICES):
            return Response({"error": "Invalid status."}, status=400)
        application.status = status_value
        application.save()

        # Email notification logic
        subject = None
        message = None
        to_email = application.seeker_email or (application.seeker.user.email if application.seeker and application.seeker.user else None)
        meeting_link = None
        interview_time = None
        if to_email:
            if status_value == "shortlisted":
                subject = "You have been shortlisted for the next round"
                message = "Congratulations! You have been shortlisted for the next round of the recruitment process. We will contact you soon with further details."
            elif status_value == "rejected":
                subject = "Application Update: Not Selected"
                message = "We regret to inform you that you have not been selected for this position. Thank you for your interest and we wish you the best in your job search."
            elif status_value == "interview":
                subject = "Congratulations! You have been selected for the next round"
                # Generate placeholder meeting link and time
                meeting_link = f"https://meet.example.com/interview/{application.id}"
                interview_time = (datetime.datetime.now() + datetime.timedelta(days=1)).strftime('%Y-%m-%d 10:00 AM')
                message = f"Congratulations! You have been selected for the next round.\n\nInterview Details:\nMeeting Link: {meeting_link}\nDate & Time: {interview_time}\n\nPlease join the meeting at the scheduled time."
            if subject and message:
                send_mail(subject, message, None, [to_email], fail_silently=True)

        return Response({"success": True, "status": application.status, "meeting_link": meeting_link, "interview_time": interview_time})

class RecommendJobsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        try:
            profile = SeekerProfile.objects.get(user=user)
            seeker_skills = set([s.lower() for s in getattr(profile, 'skills', [])])
        except SeekerProfile.DoesNotExist:
            seeker_skills = set()
        jobs = JobPost.objects.filter(is_active=True)
        job_list = []
        for job in jobs:
            job_skills = set([s.lower() for s in getattr(job, 'required_skills', [])])
            if job_skills:
                match_score = int(100 * len(seeker_skills & job_skills) / len(job_skills))
            else:
                match_score = 0
            job_list.append({
                'id': job.id,
                'title': job.title,
                'company_name': job.company_name,
                'location': job.location,
                'salary_min': job.salary_min,
                'salary_max': job.salary_max,
                'work_mode': job.work_mode,
                'job_type': job.job_type,
                'experience_required': job.experience_required,
                'description': job.description,
                'matchScore': match_score,
            })
        # Sort by matchScore descending
        job_list.sort(key=lambda x: x['matchScore'], reverse=True)
        return Response(job_list)

class ConversationListCreateView(generics.ListCreateAPIView):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(participants=self.request.user)

    def perform_create(self, serializer):
        conversation = serializer.save()
        conversation.participants.add(self.request.user)
        # Optionally add other participants from request.data['participants']
        participants = self.request.data.get('participants', [])
        for user_id in participants:
            conversation.participants.add(user_id)
        conversation.save()

class MessageListCreateView(generics.ListCreateAPIView):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        conversation_id = self.kwargs['conversation_id']
        return Message.objects.filter(conversation_id=conversation_id).order_by('timestamp')

    def perform_create(self, serializer):
        conversation_id = self.kwargs['conversation_id']
        serializer.save(sender=self.request.user, conversation_id=conversation_id)

# --- Simple Chat Bot API ---
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
import os

class SimpleChatBotAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        user_message = request.data.get("message", "")
        if not user_message:
            return Response({"error": "No message provided."}, status=400)
        try:
            import google.generativeai as genai
            genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))
            chat_model = genai.GenerativeModel("gemini-2.0-flash-001").start_chat()
            response = chat_model.send_message(user_message)
            ai_response = response.text.strip()
        except Exception as e:
            ai_response = f"[AI error: {e}]"
        return Response({
            "user_message": user_message,
            "ai_response": ai_response
        })
