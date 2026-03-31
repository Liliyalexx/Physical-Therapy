import uuid
from django.db import models


class Appointment(models.Model):
    SCHEDULED = 'scheduled'
    COMPLETED = 'completed'
    CANCELLED = 'cancelled'
    NO_SHOW = 'no_show'
    STATUS_CHOICES = [
        (SCHEDULED, 'Scheduled'),
        (COMPLETED, 'Completed'),
        (CANCELLED, 'Cancelled'),
        (NO_SHOW, 'No Show'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    patient = models.ForeignKey(
        'patients.PatientProfile', on_delete=models.CASCADE, related_name='appointments'
    )
    therapist = models.ForeignKey(
        'clinics.TherapistProfile', on_delete=models.SET_NULL, null=True, related_name='appointments'
    )
    scheduled_at = models.DateTimeField()
    duration_minutes = models.PositiveSmallIntegerField(default=60)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default=SCHEDULED)
    location = models.CharField(max_length=200, blank=True)
    session_notes = models.TextField(blank=True)
    reminder_sent = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Appointment'
        verbose_name_plural = 'Appointments'
        ordering = ['scheduled_at']

    def __str__(self):
        return f'{self.patient} — {self.scheduled_at.strftime("%Y-%m-%d %H:%M")} ({self.status})'

    def save(self, *args, **kwargs):
        is_new_completion = False
        if self.pk:
            try:
                old = Appointment.objects.get(pk=self.pk)
                if old.status != self.COMPLETED and self.status == self.COMPLETED:
                    is_new_completion = True
            except Appointment.DoesNotExist:
                pass
        super().save(*args, **kwargs)
        if is_new_completion:
            self._deduct_balance()

    def _deduct_balance(self):
        balance, _ = VisitBalance.objects.get_or_create(patient=self.patient)
        if balance.total_used < balance.total_purchased:
            balance.total_used += 1
            balance.save()
            VisitBalanceTransaction.objects.create(
                balance=balance,
                transaction_type=VisitBalanceTransaction.USE,
                amount=-1,
                appointment=self,
                note='Session completed',
            )


class VisitBalance(models.Model):
    patient = models.OneToOneField(
        'patients.PatientProfile', on_delete=models.CASCADE, related_name='visit_balance'
    )
    total_purchased = models.PositiveIntegerField(default=0)
    total_used = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def remaining(self):
        return max(0, self.total_purchased - self.total_used)

    def __str__(self):
        return f'{self.patient} — {self.remaining} sessions remaining'


class VisitBalanceTransaction(models.Model):
    PURCHASE = 'purchase'
    USE = 'use'
    REFUND = 'refund'
    ADJUSTMENT = 'adjustment'
    TYPE_CHOICES = [
        (PURCHASE, 'Purchase'),
        (USE, 'Session Used'),
        (REFUND, 'Refund'),
        (ADJUSTMENT, 'Adjustment'),
    ]

    balance = models.ForeignKey(VisitBalance, on_delete=models.CASCADE, related_name='transactions')
    transaction_type = models.CharField(max_length=15, choices=TYPE_CHOICES)
    amount = models.IntegerField()
    note = models.CharField(max_length=300, blank=True)
    appointment = models.ForeignKey(
        Appointment, on_delete=models.SET_NULL, null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(
        'accounts.CustomUser', on_delete=models.SET_NULL, null=True, blank=True
    )

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.get_transaction_type_display()} {self.amount:+d} for {self.balance.patient}'
