import uuid
from datetime import timedelta
from django.db import models
from django.utils import timezone


class PatientProfile(models.Model):
    user = models.OneToOneField(
        'accounts.CustomUser',
        on_delete=models.CASCADE,
        related_name='patient_profile',
        null=True,
        blank=True,
    )
    therapist = models.ForeignKey(
        'clinics.TherapistProfile',
        on_delete=models.SET_NULL,
        null=True,
        related_name='patients'
    )
    clinic = models.ForeignKey(
        'clinics.Clinic',
        on_delete=models.PROTECT,
        related_name='patients'
    )
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=30, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    date_of_trauma = models.DateField(null=True, blank=True)
    diagnosis = models.TextField(blank=True)
    doctor_name = models.CharField(max_length=200, blank=True)
    doctor_prescription_text = models.TextField(blank=True)
    doctor_prescription_file = models.FileField(
        upload_to='prescriptions/', null=True, blank=True
    )
    sessions_per_week = models.PositiveSmallIntegerField(default=2)
    home_exercise_days_per_week = models.PositiveSmallIntegerField(default=3)
    therapist_notes = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Patient Profile'
        verbose_name_plural = 'Patient Profiles'
        ordering = ['last_name', 'first_name']

    def __str__(self):
        return f'{self.first_name} {self.last_name}'

    @property
    def full_name(self):
        return f'{self.first_name} {self.last_name}'


class PatientInvite(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField()
    therapist = models.ForeignKey(
        'clinics.TherapistProfile',
        on_delete=models.CASCADE,
        related_name='invites'
    )
    clinic = models.ForeignKey(
        'clinics.Clinic',
        on_delete=models.CASCADE,
        related_name='invites'
    )
    patient = models.OneToOneField(
        PatientProfile,
        on_delete=models.CASCADE,
        related_name='invite',
        null=True,
        blank=True,
    )
    token = models.UUIDField(default=uuid.uuid4, unique=True)
    accepted = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Patient Invite'
        verbose_name_plural = 'Patient Invites'
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.expires_at:
            from django.conf import settings
            days = getattr(settings, 'INVITE_EXPIRE_DAYS', 7)
            self.expires_at = timezone.now() + timedelta(days=days)
        super().save(*args, **kwargs)

    @property
    def is_expired(self):
        return timezone.now() > self.expires_at

    def __str__(self):
        return f'Invite for {self.email}'
