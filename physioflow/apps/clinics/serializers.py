from rest_framework import serializers
from .models import Clinic, TherapistProfile
from apps.accounts.serializers import UserSerializer


class ClinicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Clinic
        fields = ['id', 'name', 'address', 'phone', 'email', 'website',
                  'logo', 'subscription_plan', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at']


class TherapistProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    clinic = ClinicSerializer(read_only=True)

    class Meta:
        model = TherapistProfile
        fields = ['id', 'user', 'clinic', 'license_number', 'specialization',
                  'bio', 'years_of_experience', 'created_at']
        read_only_fields = ['id', 'created_at']


class TherapistRegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100)
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True)
    clinic_name = serializers.CharField(max_length=200)
    license_number = serializers.CharField(max_length=100, required=False, default='')
    specialization = serializers.CharField(max_length=300, required=False, default='')

    def validate(self, attrs):
        if attrs['password'] != attrs.pop('password2'):
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        return attrs
