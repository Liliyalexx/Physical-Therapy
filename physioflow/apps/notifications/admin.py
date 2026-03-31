from django.contrib import admin
from .models import Notification


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ['recipient', 'notification_type', 'title', 'is_read', 'push_sent', 'created_at']
    list_filter = ['notification_type', 'is_read', 'push_sent']
    raw_id_fields = ['recipient']
