from celery import shared_task

@shared_task
def send_async_email(subject, message, recipient_list):
    # Use Django's send_mail or any email backend
    pass 