from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

import os

class GeminiInterviewView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    @method_decorator(csrf_exempt)
    def post(self, request):
        import base64
        from google.cloud import speech_v1p1beta1 as speech
        from google.cloud import texttospeech
        import tempfile
        import mimetypes

        import google.generativeai as genai

        user_answer = (request.data.get('text') or '').strip()
        audio_file = request.data.get('audio')
        prompt = request.data.get('prompt', '')
        gemini_api_key = os.environ.get('GEMINI_API_KEY')
        debug = {}

        transcript = None
        if audio_file and not user_answer:
            try:
                with tempfile.NamedTemporaryFile(delete=False, suffix='.webm') as temp_audio:
                    for chunk in audio_file.chunks():
                        temp_audio.write(chunk)
                mime_type, _ = mimetypes.guess_type(temp_audio.name)
                if mime_type == 'audio/webm':
                    import subprocess
                    wav_path = temp_audio.name + '.wav'
                    subprocess.run(['ffmpeg', '-y', '-i', temp_audio.name, wav_path], check=True)
                    audio_path = wav_path
                else:
                    audio_path = temp_audio.name

                client = speech.SpeechClient()
                with open(audio_path, 'rb') as f:
                    content = f.read()
                audio = speech.RecognitionAudio(content=content)
                config = speech.RecognitionConfig(
                    encoding=speech.RecognitionConfig.AudioEncoding.LINEAR16,
                    language_code="en-US",
                    enable_automatic_punctuation=True,
                )
                response = client.recognize(config=config, audio=audio)
                transcript = ' '.join([result.alternatives[0].transcript for result in response.results]).strip()
                user_answer = transcript
                debug['stt_transcript'] = transcript
            except Exception as e:
                debug['stt_error'] = str(e)
                user_answer = ''

        if not user_answer:
            return Response({
                'error': 'No user answer provided.',
                'ai_feedback': None,
                'done': False,
                'debug': debug
            }, status=400)

        try:
            genai.configure(api_key=gemini_api_key)
            chat_model = genai.GenerativeModel('gemini-2.0-flash-001').start_chat()
            chat_history = []
            if prompt:
                chat_history.append({"role": "user", "parts": [prompt]})
            if user_answer:
                chat_history.append({"role": "user", "parts": [user_answer]})
            context_text = '\n'.join([m['parts'][0] for m in chat_history])
            response = chat_model.send_message(context_text)
            ai_feedback = response.text.strip()
            debug['gemini_response'] = ai_feedback
        except Exception as e:
            ai_feedback = f"[Gemini API error: {e}]"
            debug['gemini_error'] = str(e)

        ai_voice_base64 = None
        try:
            tts_client = texttospeech.TextToSpeechClient()
            synthesis_input = texttospeech.SynthesisInput(text=ai_feedback)
            voice = texttospeech.VoiceSelectionParams(
                language_code="en-US",
                ssml_gender=texttospeech.SsmlVoiceGender.NEUTRAL,
            )
            audio_config = texttospeech.AudioConfig(
                audio_encoding=texttospeech.AudioEncoding.MP3
            )
            tts_response = tts_client.synthesize_speech(
                input=synthesis_input, voice=voice, audio_config=audio_config
            )
            ai_voice_base64 = base64.b64encode(tts_response.audio_content).decode('utf-8')
            debug['tts'] = 'google-success'
        except Exception as e:
            debug['tts_error'] = str(e)

        questions = [
            "Tell me about yourself.",
            "Why do you want this job?",
            "What are your strengths?",
            "Describe a challenging situation you faced.",
            "Where do you see yourself in five years?"
        ]

        current_q_idx = 0
        for idx, q in enumerate(questions):
            if q.lower() in (prompt or '').lower():
                current_q_idx = idx
        next_question = None
        done = False
        if current_q_idx + 1 < len(questions):
            next_question = questions[current_q_idx + 1]
        else:
            done = True

        return Response({
            'question_id': current_q_idx,
            'question': questions[current_q_idx],
            'user_answer': user_answer,
            'ai_feedback': ai_feedback,
            'ai_voice_base64': ai_voice_base64,
            'next_question': next_question,
            'done': done,
            'message': "Interview complete. Thank you!" if done else None,
            'debug': debug
        })
