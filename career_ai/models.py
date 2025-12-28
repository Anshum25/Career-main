from django.db import models
from django.contrib.postgres.fields import ArrayField

class AIUsageLog(models.Model):
    """Logs each AI API usage for analytics and debugging."""
    user = models.ForeignKey('auth.User', on_delete=models.SET_NULL, null=True, blank=True)
    endpoint = models.CharField(max_length=128)
    input_data = models.JSONField()
    output_data = models.JSONField()
    status = models.CharField(max_length=32, default='success')
    created_at = models.DateTimeField(auto_now_add=True)

class PromptTemplate(models.Model):
    """LLM prompt templates for each AI feature, editable by admin."""
    name = models.CharField(max_length=64, unique=True)
    template = models.TextField()
    updated_at = models.DateTimeField(auto_now=True)

class VectorIndex(models.Model):
    """Stores vector embeddings for search/retrieval (PGVector integration)."""
    object_type = models.CharField(max_length=64)  # e.g., 'resume', 'job', 'skill'
    object_id = models.CharField(max_length=64)    # external ID reference
    embedding = ArrayField(models.FloatField(), size=1536)  # default OpenAI/SBERT size
    meta = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

# Create your models here.
