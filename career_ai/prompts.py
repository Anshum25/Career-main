from .models import PromptTemplate

DEFAULT_PROMPTS = {
    "career_path": "Given a user's profile, resume, and goals, suggest a step-by-step career roadmap.",
    "resume_score": "Score this resume for ATS, clarity, and skill match. Give 3 improvement tips.",
    "interview_analyze": "Analyze this interview transcript for confidence, sentiment, and improvement tips.",
    "skill_match": "Compare these skills to job requirements and return similarity score.",
}

def get_prompt(name):
    try:
        return PromptTemplate.objects.get(name=name).template
    except PromptTemplate.DoesNotExist:
        return DEFAULT_PROMPTS.get(name, "")
