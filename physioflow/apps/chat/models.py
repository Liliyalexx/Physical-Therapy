import uuid
from django.db import models


class ChatRoom(models.Model):
    THERAPIST_PATIENT = 'therapist_patient'
    THERAPIST_DOCTOR = 'therapist_doctor'
    ROOM_TYPE_CHOICES = [
        (THERAPIST_PATIENT, 'Therapist–Patient'),
        (THERAPIST_DOCTOR, 'Therapist–Doctor'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    room_type = models.CharField(max_length=20, choices=ROOM_TYPE_CHOICES)
    therapist = models.ForeignKey(
        'clinics.TherapistProfile', on_delete=models.CASCADE, related_name='chat_rooms'
    )
    patient = models.ForeignKey(
        'patients.PatientProfile', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='chat_rooms'
    )
    doctor_email = models.EmailField(blank=True)
    doctor_name = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Chat Room'
        verbose_name_plural = 'Chat Rooms'
        ordering = ['-created_at']

    def __str__(self):
        if self.room_type == self.THERAPIST_PATIENT and self.patient:
            return f'{self.therapist} ↔ {self.patient}'
        return f'{self.therapist} ↔ Dr. {self.doctor_name}'


class Message(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    room = models.ForeignKey(ChatRoom, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(
        'accounts.CustomUser', on_delete=models.SET_NULL, null=True, related_name='sent_messages'
    )
    content = models.TextField(blank=True)
    attachment = models.FileField(upload_to='chat_attachments/', null=True, blank=True)
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Message'
        verbose_name_plural = 'Messages'
        ordering = ['created_at']

    def __str__(self):
        sender_name = self.sender.full_name if self.sender else 'Unknown'
        return f'{sender_name}: {self.content[:50]}'
