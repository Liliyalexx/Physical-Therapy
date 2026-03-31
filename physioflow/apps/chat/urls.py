from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ChatRoomViewSet, MessageListView

router = DefaultRouter()
router.register('chat/rooms', ChatRoomViewSet, basename='chat-rooms')

urlpatterns = [
    path('', include(router.urls)),
    path('chat/rooms/<uuid:room_id>/messages/', MessageListView.as_view(), name='room-messages'),
]
