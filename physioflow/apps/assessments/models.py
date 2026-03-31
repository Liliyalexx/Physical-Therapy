import uuid
from django.db import models


class TestResult(models.Model):
    START = 'start'
    MID_TERM = 'mid_term'
    FINAL = 'final'
    STAGE_CHOICES = [(START, 'Start'), (MID_TERM, 'Mid-Term'), (FINAL, 'Final')]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    patient = models.ForeignKey(
        'patients.PatientProfile', on_delete=models.CASCADE, related_name='test_results'
    )
    therapist = models.ForeignKey(
        'clinics.TherapistProfile', on_delete=models.SET_NULL, null=True
    )
    stage = models.CharField(max_length=10, choices=STAGE_CHOICES)
    test_date = models.DateField()
    pain_score = models.PositiveSmallIntegerField(
        null=True, blank=True,
        help_text='Visual Analogue Scale 0–10 (0=no pain, 10=worst pain)'
    )
    mobility_score = models.PositiveSmallIntegerField(
        null=True, blank=True,
        help_text='0–100% of normal range of motion'
    )
    strength_score = models.PositiveSmallIntegerField(
        null=True, blank=True,
        help_text='0–100% compared to unaffected side'
    )
    functional_score = models.PositiveSmallIntegerField(
        null=True, blank=True,
        help_text='0–100 functional outcome score'
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Test Result'
        verbose_name_plural = 'Test Results'
        ordering = ['test_date']
        unique_together = [('patient', 'stage')]

    def __str__(self):
        return f'{self.patient} — {self.get_stage_display()} ({self.test_date})'


class TestMetric(models.Model):
    result = models.ForeignKey(TestResult, on_delete=models.CASCADE, related_name='metrics')
    label = models.CharField(max_length=100)
    value = models.CharField(max_length=100)
    unit = models.CharField(max_length=30, blank=True)

    def __str__(self):
        return f'{self.label}: {self.value} {self.unit}'
