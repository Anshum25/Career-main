from pgvector.django import VectorExtension
from .models import VectorIndex

class VectorStore:
    @staticmethod
    def add_embedding(object_type, object_id, embedding, meta=None):
        VectorIndex.objects.create(
            object_type=object_type,
            object_id=object_id,
            embedding=embedding,
            meta=meta or {}
        )

    @staticmethod
    def search_embedding(object_type, query_embedding, top_k=5):
        # PGVector similarity search (cosine distance)
        return VectorIndex.objects.filter(object_type=object_type).order_by(
            VectorIndex.embedding.cosine_distance(query_embedding)
        )[:top_k]
