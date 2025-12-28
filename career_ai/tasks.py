from celery import shared_task
from .models import AIUsageLog

@shared_task
def log_ai_usage(user_id, endpoint, input_data, output_data, status="success"):
    AIUsageLog.objects.create(
        user_id=user_id,
        endpoint=endpoint,
        input_data=input_data,
        output_data=output_data,
        status=status
    )

# Example async AI task (stub)
@shared_task
def run_career_path_recommendation(user_id, profile, resume, goals):
    # TODO: Run LLM + kNN model, log usage
    result = {"steps": ["Get Python cert.", "Apply for Data Analyst roles."]}
    log_ai_usage(user_id, "career_path_recommend", {"profile": profile, "resume": resume, "goals": goals}, result)
    return result
