from rest_framework import viewsets, generics, permissions, status
from rest_framework.response import Response
from django.utils import timezone
from django.shortcuts import get_object_or_404

from .models import ExerciseProgram, ProgramItem
from .serializers import ExerciseProgramSerializer, MarkItemCompleteSerializer
from apps.patients.models import PatientProfile
from apps.patients.permissions import IsTherapist


class PatientProgramViewSet(viewsets.ModelViewSet):
    serializer_class = ExerciseProgramSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTherapist()]
        return [permissions.IsAuthenticated()]

    def get_patient(self):
        patient_id = self.kwargs['patient_id']
        if self.request.user.is_therapist:
            return get_object_or_404(
                PatientProfile,
                id=patient_id,
                therapist=self.request.user.therapist_profile,
            )
        return get_object_or_404(PatientProfile, id=patient_id, user=self.request.user)

    def get_queryset(self):
        patient = self.get_patient()
        return ExerciseProgram.objects.filter(patient=patient).prefetch_related(
            'items__exercise__category__body_region'
        )

    def perform_create(self, serializer):
        patient = self.get_patient()
        serializer.save(
            patient=patient,
            therapist=self.request.user.therapist_profile,
        )


class MarkItemCompleteView(generics.UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = MarkItemCompleteSerializer

    def get_object(self):
        patient_id = self.kwargs['patient_id']
        item_id = self.kwargs['item_id']
        if self.request.user.is_patient:
            return get_object_or_404(
                ProgramItem,
                id=item_id,
                program__patient__user=self.request.user,
            )
        return get_object_or_404(
            ProgramItem,
            id=item_id,
            program__patient__id=patient_id,
            program__therapist=self.request.user.therapist_profile,
        )

    def update(self, request, *args, **kwargs):
        item = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        completed = serializer.validated_data['completed']
        item.completed = completed
        item.completed_at = timezone.now() if completed else None
        item.save()
        return Response({'completed': item.completed, 'completed_at': item.completed_at})
