from rest_framework import viewsets, generics, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import PatientProfile, PatientInvite
from .serializers import (
    PatientProfileSerializer, PatientProfileCreateSerializer,
    PatientInviteSerializer, SendInviteSerializer
)
from .permissions import IsTherapist
from apps.notifications.tasks import send_invite_email


class PatientViewSet(viewsets.ModelViewSet):
    permission_classes = [IsTherapist]
    search_fields = ['first_name', 'last_name', 'email', 'diagnosis']
    ordering_fields = ['last_name', 'created_at']
    ordering = ['last_name']

    def get_queryset(self):
        return PatientProfile.objects.filter(
            therapist=self.request.user.therapist_profile
        ).select_related('visit_balance')

    def get_serializer_class(self):
        if self.action in ['create']:
            return PatientProfileCreateSerializer
        return PatientProfileSerializer

    def perform_create(self, serializer):
        therapist = self.request.user.therapist_profile
        patient = serializer.save(therapist=therapist, clinic=therapist.clinic)
        # Auto-create balance
        from apps.appointments.models import VisitBalance
        VisitBalance.objects.create(patient=patient)

    @action(detail=False, methods=['post'], url_path='invite')
    def invite(self, request):
        serializer = SendInviteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        patient_id = serializer.validated_data['patient_id']

        try:
            patient = PatientProfile.objects.get(
                id=patient_id,
                therapist=request.user.therapist_profile
            )
        except PatientProfile.DoesNotExist:
            return Response({'error': 'Patient not found.'}, status=404)

        therapist = request.user.therapist_profile
        invite, created = PatientInvite.objects.get_or_create(
            patient=patient,
            accepted=False,
            defaults={
                'email': patient.email,
                'therapist': therapist,
                'clinic': therapist.clinic,
            }
        )
        if not created and invite.is_expired:
            invite.delete()
            invite = PatientInvite.objects.create(
                email=patient.email,
                therapist=therapist,
                clinic=therapist.clinic,
                patient=patient,
            )

        send_invite_email.delay(str(invite.token), patient.email, patient.full_name,
                                request.user.full_name)
        return Response(PatientInviteSerializer(invite).data, status=201)


class AcceptInviteView(generics.GenericAPIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, token):
        try:
            invite = PatientInvite.objects.get(token=token, accepted=False)
        except PatientInvite.DoesNotExist:
            return Response({'error': 'Invalid or already used invite.'}, status=404)
        if invite.is_expired:
            return Response({'error': 'Invite has expired.'}, status=400)
        return Response({
            'valid': True,
            'email': invite.email,
            'token': str(invite.token),
            'therapist_name': invite.therapist.user.full_name,
            'clinic_name': invite.clinic.name,
        })


class MyPatientProfileView(generics.RetrieveAPIView):
    serializer_class = PatientProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user.patient_profile
