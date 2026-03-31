from rest_framework import viewsets, generics, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend

from .models import Appointment, VisitBalance, VisitBalanceTransaction
from .serializers import (
    AppointmentSerializer, VisitBalanceSerializer, AddTransactionSerializer,
    VisitBalanceTransactionSerializer
)
from apps.patients.permissions import IsTherapist
from apps.patients.models import PatientProfile


class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'patient']

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTherapist()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.is_therapist:
            return Appointment.objects.filter(
                therapist=user.therapist_profile
            ).select_related('patient')
        return Appointment.objects.filter(patient__user=user).select_related('patient')

    def perform_create(self, serializer):
        serializer.save(therapist=self.request.user.therapist_profile)

    @action(detail=False, methods=['get'], url_path='upcoming')
    def upcoming(self, request):
        now = timezone.now()
        qs = self.get_queryset().filter(scheduled_at__gte=now, status=Appointment.SCHEDULED)[:10]
        return Response(AppointmentSerializer(qs, many=True).data)


class VisitBalanceView(generics.RetrieveAPIView):
    serializer_class = VisitBalanceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        patient_id = self.kwargs['patient_id']
        if self.request.user.is_therapist:
            patient = get_object_or_404(
                PatientProfile, id=patient_id,
                therapist=self.request.user.therapist_profile
            )
        else:
            patient = get_object_or_404(PatientProfile, id=patient_id, user=self.request.user)
        balance, _ = VisitBalance.objects.get_or_create(patient=patient)
        return balance


class AddTransactionView(generics.CreateAPIView):
    permission_classes = [IsTherapist]
    serializer_class = AddTransactionSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        patient_id = self.kwargs['patient_id']
        patient = get_object_or_404(
            PatientProfile, id=patient_id,
            therapist=request.user.therapist_profile
        )
        balance, _ = VisitBalance.objects.get_or_create(patient=patient)
        data = serializer.validated_data
        amount = data['amount']
        if data['transaction_type'] == 'purchase':
            balance.total_purchased += amount
        elif data['transaction_type'] == 'refund':
            balance.total_purchased = max(0, balance.total_purchased - amount)
        elif data['transaction_type'] == 'adjustment':
            balance.total_purchased += amount
        balance.save()
        tx = VisitBalanceTransaction.objects.create(
            balance=balance,
            transaction_type=data['transaction_type'],
            amount=amount,
            note=data.get('note', ''),
            created_by=request.user,
        )
        return Response(VisitBalanceTransactionSerializer(tx).data, status=201)
