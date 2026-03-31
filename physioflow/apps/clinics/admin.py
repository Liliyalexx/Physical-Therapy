from django.contrib import admin
from .models import Clinic, TherapistProfile


@admin.register(Clinic)
class ClinicAdmin(admin.ModelAdmin):
    list_display = ['name', 'subscription_plan', 'is_active', 'created_at']
    list_filter = ['subscription_plan', 'is_active']
    search_fields = ['name', 'email']


@admin.register(TherapistProfile)
class TherapistProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'clinic', 'specialization', 'license_number']
    list_filter = ['clinic']
    search_fields = ['user__email', 'user__first_name', 'user__last_name']
    raw_id_fields = ['user', 'clinic']
