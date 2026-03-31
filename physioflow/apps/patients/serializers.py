from rest_framework import serializers
from .models import PatientProfile, PatientInvite


class PatientProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()
    remaining_sessions = serializers.SerializerMethodField()

    class Meta:
        model = PatientProfile
        fields = [
            'id', 'full_name', 'first_name', 'last_name', 'email', 'phone',
            'date_of_birth', 'date_of_trauma', 'diagnosis',
            'doctor_name', 'doctor_prescription_text', 'doctor_prescription_file',
            'sessions_per_week', 'home_exercise_days_per_week',
            'therapist_notes', 'is_active', 'created_at', 'updated_at',
            'remaining_sessions',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'remaining_sessions']

    def get_remaining_sessions(self, obj):
        if hasattr(obj, 'visit_balance'):
            b = obj.visit_balance
            return b.total_purchased - b.total_used
        return 0


class PatientProfileCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = PatientProfile
        fields = [
            'first_name', 'last_name', 'email', 'phone',
            'date_of_birth', 'date_of_trauma', 'diagnosis',
            'doctor_name', 'doctor_prescription_text', 'doctor_prescription_file',
            'sessions_per_week', 'home_exercise_days_per_week',
        ]


class PatientInviteSerializer(serializers.ModelSerializer):
    class Meta:
        model = PatientInvite
        fields = ['id', 'email', 'token', 'accepted', 'expires_at', 'created_at']
        read_only_fields = ['id', 'token', 'accepted', 'expires_at', 'created_at']


class SendInviteSerializer(serializers.Serializer):
    patient_id = serializers.IntegerField()
