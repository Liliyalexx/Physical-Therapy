from rest_framework import viewsets, generics, permissions
from rest_framework.pagination import CursorPagination
from django.shortcuts import get_object_or_404

from .models import ChatRoom, Message
from .serializers import ChatRoomSerializer, MessageSerializer


class MessageCursorPagination(CursorPagination):
    page_size = 30
    ordering = '-created_at'


class ChatRoomViewSet(viewsets.ModelViewSet):
    serializer_class = ChatRoomSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_therapist:
            return ChatRoom.objects.filter(
                therapist=user.therapist_profile
            ).prefetch_related('messages')
        return ChatRoom.objects.filter(
            patient__user=user
        ).prefetch_related('messages')

    def perform_create(self, serializer):
        serializer.save(therapist=self.request.user.therapist_profile)

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx['request'] = self.request
        return ctx


class MessageListView(generics.ListAPIView):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = MessageCursorPagination

    def get_queryset(self):
        room_id = self.kwargs['room_id']
        user = self.request.user
        if user.is_therapist:
            room = get_object_or_404(ChatRoom, id=room_id, therapist=user.therapist_profile)
        else:
            room = get_object_or_404(ChatRoom, id=room_id, patient__user=user)
        # Mark messages as read when fetching
        room.messages.filter(is_read=False).exclude(sender=user).update(
            is_read=True
        )
        return room.messages.all()
