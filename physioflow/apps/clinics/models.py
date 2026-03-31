import uuid
from django.db import models


class Clinic(models.Model):
    BASIC = 'basic'
    PROFESSIONAL = 'professional'
    ENTERPRISE = 'enterprise'
    PLAN_CHOICES = [(BASIC, 'Basic'), (PROFESSIONAL, 'Professional'), (ENTERPRISE, 'Enterprise')]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    address = models.TextField(blank=True)
    phone = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    website = models.URLField(blank=True)
    logo = models.ImageField(upload_to='clinic_logos/', null=True, blank=True)
    subscription_plan = models.CharField(max_length=20, choices=PLAN_CHOICES, default=BASIC)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Clinic'
        verbose_name_plural = 'Clinics'
        ordering = ['name']

    def __str__(self):
        return self.name


class TherapistProfile(models.Model):
    user = models.OneToOneField(
        'accounts.CustomUser',
        on_delete=models.CASCADE,
        related_name='therapist_profile'
    )
    clinic = models.ForeignKey(Clinic, on_delete=models.PROTECT, related_name='therapists')
    license_number = models.CharField(max_length=100, blank=True)
    specialization = models.CharField(max_length=300, blank=True)
    bio = models.TextField(blank=True)
    years_of_experience = models.PositiveSmallIntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Therapist Profile'
        verbose_name_plural = 'Therapist Profiles'

    def __str__(self):
        return f'Dr. {self.user.full_name} — {self.clinic.name}'
