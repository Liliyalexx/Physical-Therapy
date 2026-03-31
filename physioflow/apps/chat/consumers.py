import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.utils import timezone


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f'chat_{self.room_id}'
        user = self.scope.get('user')

        if not user or not user.is_authenticated:
            await self.close()
            return

        # Verify user has access to this room
        has_access = await self.check_room_access(user, self.room_id)
        if not has_access:
            await self.close()
            return

        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        msg_type = data.get('type')
        user = self.scope['user']

        if msg_type == 'message.send':
            content = data.get('content', '').strip()
            if not content:
                return
            message = await self.save_message(user, self.room_id, content)
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'chat_message',
                    'id': str(message.id),
                    'sender_id': str(user.id),
                    'sender_name': user.full_name,
                    'sender_avatar': user.avatar.url if user.avatar else None,
                    'content': message.content,
                    'created_at': message.created_at.isoformat(),
                    'is_read': False,
                }
            )

        elif msg_type == 'typing.start':
            await self.channel_layer.group_send(
                self.room_group_name,
                {'type': 'typing_indicator', 'user_id': str(user.id), 'typing': True}
            )

        elif msg_type == 'typing.stop':
            await self.channel_layer.group_send(
                self.room_group_name,
                {'type': 'typing_indicator', 'user_id': str(user.id), 'typing': False}
            )

        elif msg_type == 'message.read':
            message_id = data.get('message_id')
            if message_id:
                await self.mark_message_read(message_id, user)

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'message.received',
            'id': event['id'],
            'sender_id': event['sender_id'],
            'sender_name': event['sender_name'],
            'sender_avatar': event['sender_avatar'],
            'content': event['content'],
            'created_at': event['created_at'],
            'is_read': event['is_read'],
        }))

    async def typing_indicator(self, event):
        await self.send(text_data=json.dumps({
            'type': 'typing',
            'user_id': event['user_id'],
            'typing': event['typing'],
        }))

    @database_sync_to_async
    def check_room_access(self, user, room_id):
        from apps.chat.models import ChatRoom
        try:
            room = ChatRoom.objects.get(id=room_id)
            if user.is_therapist:
                return room.therapist.user == user
            if user.is_patient:
                return room.patient is not None and room.patient.user == user
        except ChatRoom.DoesNotExist:
            pass
        return False

    @database_sync_to_async
    def save_message(self, user, room_id, content):
        from apps.chat.models import ChatRoom, Message
        room = ChatRoom.objects.get(id=room_id)
        return Message.objects.create(room=room, sender=user, content=content)

    @database_sync_to_async
    def mark_message_read(self, message_id, user):
        from apps.chat.models import Message
        Message.objects.filter(id=message_id, is_read=False).exclude(
            sender=user
        ).update(is_read=True, read_at=timezone.now())


class NotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            await self.close()
            return
        self.group_name = f'notifications_{user.id}'
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data):
        data = json.loads(text_data)
        if data.get('type') == 'notification.read':
            await self.mark_notification_read(data.get('notification_id'))

    async def notification_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'notification.new',
            'id': event['id'],
            'notification_type': event['notification_type'],
            'title': event['title'],
            'body': event['body'],
            'created_at': event['created_at'],
        }))

    @database_sync_to_async
    def mark_notification_read(self, notification_id):
        from apps.notifications.models import Notification
        if notification_id:
            Notification.objects.filter(
                id=notification_id, recipient=self.scope['user']
            ).update(is_read=True)
