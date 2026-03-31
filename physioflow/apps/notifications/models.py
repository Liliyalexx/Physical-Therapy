import uuid
from django.db import models


class Notification(models.Model):
    APPOINTMENT_REMINDER = 'appointment_reminder'
    PROGRAM_ASSIGNED = 'program_assigned'
    RESULT_ADDED = 'result_added'
    MESSAGE_RECEIVED = 'message_received'
    INVITE_ACCEPTED = 'invite_accepted'
    TYPE_CHOICES = [
        (APPOINTMENT_REMINDER, 'Appointment Reminder'),
        (PROGRAM_ASSIGNED, 'Program Assigned'),
        (RESULT_ADDED, 'Result Added'),
        (MESSAGE_RECEIVED, 'Message Received'),
        (INVITE_ACCEPTED, 'Invite Accepted'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    recipient = models.ForeignKey(
        'accounts.CustomUser', on_delete=models.CASCADE, related_name='notifications'
    )
    notification_type = models.CharField(max_length=30, choices=TYPE_CHOICES)
    title = models.CharField(max_length=200)
    body = models.TextField()
    is_read = models.BooleanField(default=False)
    related_object_id = models.CharField(max_length=100, blank=True)
    push_sent = models.BooleanField(default=False)
    email_sent = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Notification'
        verbose_name_plural = 'Notifications'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.notification_type} → {self.recipient}'
