import speech_recognition as sr
from gtts import gTTS
import pygame
import time
import os
import uuid
import google.generativeai as genai
from django.core.management.base import BaseCommand
from django.conf import settings

# Get Gemini API key from environment or settings
GEMINI_API_KEY = getattr(settings, 'GEMINI_API_KEY', os.getenv('GEMINI_API_KEY'))
if not GEMINI_API_KEY:
    raise Exception('GEMINI_API_KEY must be set in your environment or Django settings.')

genai.configure(api_key=GEMINI_API_KEY)
chat_model = genai.GenerativeModel("gemini-2.0-flash-001").start_chat()
recognizer = sr.Recognizer()

def listen():
    with sr.Microphone() as source:
        print("🎙️ Listening...")
        recognizer.adjust_for_ambient_noise(source, duration=1)
        audio = recognizer.listen(source)
    try:
        text = recognizer.recognize_google(audio, language="en-US")
        print(f"🗣️ You said: {text}")
        return text
    except sr.UnknownValueError:
        print("❌ Sorry, I could not understand what you said.")
        return None
    except sr.RequestError as e:
        print(f"⚠️ Google Speech Recognition error: {e}")
        return None

def ask_gemini(prompt):
    print("🤖 Soch rahi hoon thoda...")
    try:
        # Professional, classic English interview prompt
        system_prompt = (
            "You are a professional, classic job interviewer. "
            "Conduct the interview in English. Ask structured, relevant questions and provide feedback or follow-up as needed. "
            "Keep the tone formal and clear."
        )
        response = chat_model.send_message(f"{system_prompt}\nCandidate: {prompt}")
        answer = response.text.strip()
        print(f"🤖 Interviewer: {answer}")
        return answer
    except Exception as e:
        print(f"❌ Gemini API Error: {e}")
        return "Sorry, there was an error with the Gemini API."

def speak(text):
    print("🔊 Bolti hoon...")
    tts = gTTS(text=text, lang='en', slow=False)
    filename = f"temp_{uuid.uuid4().hex}.mp3"
    tts.save(filename)

    pygame.mixer.init()
    pygame.mixer.music.load(filename)
    pygame.mixer.music.play()

    while pygame.mixer.music.get_busy():
        time.sleep(0.1)

    os.remove(filename)

class Command(BaseCommand):
    help = 'Run AI-powered professional English voice interview with Gemini'

    def handle(self, *args, **options):
        print("🚀 Interview started! Please answer the questions in English.")
        while True:
            user_input = listen()
            if user_input:
                gpt_response = ask_gemini(user_input)
                speak(gpt_response)
