from rest_framework import viewsets, permissions
from django.shortcuts import get_object_or_404

from .models import TestResult
from .serializers import TestResultSerializer
from apps.patients.models import PatientProfile
from apps.patients.permissions import IsTherapist


class TestResultViewSet(viewsets.ModelViewSet):
    serializer_class = TestResultSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTherapist()]
        return [permissions.IsAuthenticated()]

    def get_patient(self):
        patient_id = self.kwargs['patient_id']
        user = self.request.user
        if user.is_therapist:
            return get_object_or_404(
                PatientProfile, id=patient_id,
                therapist=user.therapist_profile
            )
        return get_object_or_404(PatientProfile, id=patient_id, user=user)

    def get_queryset(self):
        patient = self.get_patient()
        return TestResult.objects.filter(patient=patient).prefetch_related('metrics')

    def perform_create(self, serializer):
        patient = self.get_patient()
        serializer.save(
            patient=patient,
            therapist=self.request.user.therapist_profile,
        )
