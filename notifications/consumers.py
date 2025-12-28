import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import UntypedToken
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from django.conf import settings
from urllib.parse import parse_qs
from accounts.models import Conversation, Message
import jwt

User = get_user_model()

class NotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        if self.scope["user"].is_anonymous:
            await self.close()
        else:
            self.group_name = f"user_{self.scope['user'].id}"
            await self.channel_layer.group_add(self.group_name, self.channel_name)
            await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def send_notification(self, event):
        await self.send(text_data=json.dumps(event["content"])) 

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.conversation_id = self.scope['url_route']['kwargs']['conversation_id']
        self.user = await self.get_user_from_jwt()
        if not self.user or not self.user.is_authenticated:
            await self.close()
            return
        self.group_name = f"chat_{self.conversation_id}"
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()
        # Optionally: notify others user joined

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data=None, bytes_data=None):
        data = json.loads(text_data)
        msg_type = data.get("type", "message")
        if msg_type == "message":
            message = await self.save_message(data)
            await self.channel_layer.group_send(
                self.group_name,
                {
                    "type": "chat_message",
                    "message": {
                        "id": message.id,
                        "conversation": str(message.conversation_id),
                        "sender": str(message.sender_id),
                        "content": message.content,
                        "timestamp": message.timestamp.isoformat(),
                        "is_read": message.is_read,
                        "type": message.type,
                        "file": message.file.url if message.file else None,
                    },
                },
            )
        elif msg_type == "typing":
            await self.channel_layer.group_send(
                self.group_name,
                {
                    "type": "typing_indicator",
                    "user_id": str(self.user.id),
                },
            )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({"type": "message", **event["message"]}))

    async def typing_indicator(self, event):
        await self.send(text_data=json.dumps({"type": "typing", "user_id": event["user_id"]}))

    @database_sync_to_async
    def save_message(self, data):
        return Message.objects.create(
            conversation_id=self.conversation_id,
            sender=self.user,
            content=data.get("content", ""),
            type=data.get("msgtype", "text"),
        )

    async def get_user_from_jwt(self):
        # JWT in query string: ws://.../ws/chat/<id>/?token=JWT
        query_string = self.scope["query_string"].decode()
        token = parse_qs(query_string).get("token", [None])[0]
        if not token:
            return None
        try:
            validated = UntypedToken(token)
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
            user_id = payload.get("user_id")
            return await database_sync_to_async(User.objects.get)(id=user_id)
        except (InvalidToken, TokenError, User.DoesNotExist, Exception):
            return None 