from django.contrib import admin
from .models import ChatRoom, Message


@admin.register(ChatRoom)
class ChatRoomAdmin(admin.ModelAdmin):
    list_display = ['therapist', 'patient', 'room_type', 'created_at']
    list_filter = ['room_type']


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ['sender', 'room', 'content', 'is_read', 'created_at']
    list_filter = ['is_read']
    raw_id_fields = ['sender', 'room']
