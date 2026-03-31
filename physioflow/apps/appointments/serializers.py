from rest_framework import serializers
from .models import Appointment, VisitBalance, VisitBalanceTransaction


class AppointmentSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    patient_name = serializers.CharField(source='patient.full_name', read_only=True)

    class Meta:
        model = Appointment
        fields = [
            'id', 'patient', 'patient_name', 'therapist', 'scheduled_at',
            'duration_minutes', 'status', 'status_display', 'location',
            'session_notes', 'reminder_sent', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'reminder_sent', 'created_at', 'updated_at']


class VisitBalanceTransactionSerializer(serializers.ModelSerializer):
    transaction_type_display = serializers.CharField(
        source='get_transaction_type_display', read_only=True
    )

    class Meta:
        model = VisitBalanceTransaction
        fields = [
            'id', 'transaction_type', 'transaction_type_display',
            'amount', 'note', 'appointment', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class VisitBalanceSerializer(serializers.ModelSerializer):
    remaining = serializers.ReadOnlyField()
    transactions = VisitBalanceTransactionSerializer(many=True, read_only=True)

    class Meta:
        model = VisitBalance
        fields = ['id', 'total_purchased', 'total_used', 'remaining', 'updated_at', 'transactions']
        read_only_fields = ['id', 'total_used', 'remaining', 'updated_at']


class AddTransactionSerializer(serializers.Serializer):
    transaction_type = serializers.ChoiceField(
        choices=['purchase', 'refund', 'adjustment']
    )
    amount = serializers.IntegerField()
    note = serializers.CharField(max_length=300, required=False, default='')
