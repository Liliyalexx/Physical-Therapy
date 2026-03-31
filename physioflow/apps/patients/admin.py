from django.contrib import admin
from .models import PatientProfile, PatientInvite


@admin.register(PatientProfile)
class PatientProfileAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'email', 'therapist', 'clinic', 'is_active', 'created_at']
    list_filter = ['is_active', 'clinic', 'therapist']
    search_fields = ['first_name', 'last_name', 'email']
    raw_id_fields = ['user', 'therapist', 'clinic']


@admin.register(PatientInvite)
class PatientInviteAdmin(admin.ModelAdmin):
    list_display = ['email', 'therapist', 'accepted', 'expires_at', 'created_at']
    list_filter = ['accepted']
    search_fields = ['email']
