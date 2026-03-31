from django.contrib import admin
from .models import Appointment, VisitBalance, VisitBalanceTransaction


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ['patient', 'therapist', 'scheduled_at', 'status', 'duration_minutes']
    list_filter = ['status', 'therapist']
    search_fields = ['patient__first_name', 'patient__last_name']
    date_hierarchy = 'scheduled_at'


@admin.register(VisitBalance)
class VisitBalanceAdmin(admin.ModelAdmin):
    list_display = ['patient', 'total_purchased', 'total_used', 'remaining']
    readonly_fields = ['remaining', 'updated_at']


@admin.register(VisitBalanceTransaction)
class VisitBalanceTransactionAdmin(admin.ModelAdmin):
    list_display = ['balance', 'transaction_type', 'amount', 'created_at']
    list_filter = ['transaction_type']
    readonly_fields = ['created_at']
