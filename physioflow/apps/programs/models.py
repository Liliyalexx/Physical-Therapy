import uuid
from django.db import models


class ExerciseProgram(models.Model):
    APPOINTMENT = 'appointment'
    HOME = 'home'
    PROGRAM_TYPE_CHOICES = [(APPOINTMENT, 'Appointment'), (HOME, 'Home Program')]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    patient = models.ForeignKey(
        'patients.PatientProfile', on_delete=models.CASCADE, related_name='programs'
    )
    therapist = models.ForeignKey(
        'clinics.TherapistProfile', on_delete=models.SET_NULL, null=True, related_name='programs'
    )
    appointment = models.ForeignKey(
        'appointments.Appointment', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='programs'
    )
    program_type = models.CharField(max_length=15, choices=PROGRAM_TYPE_CHOICES, default=HOME)
    name = models.CharField(max_length=200, blank=True)
    notes = models.TextField(blank=True)
    assigned_date = models.DateField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Exercise Program'
        verbose_name_plural = 'Exercise Programs'
        ordering = ['-assigned_date']

    def __str__(self):
        return f'{self.get_program_type_display()} — {self.patient} ({self.assigned_date})'


class ProgramItem(models.Model):
    program = models.ForeignKey(ExerciseProgram, on_delete=models.CASCADE, related_name='items')
    exercise = models.ForeignKey('exercises.Exercise', on_delete=models.CASCADE)
    sets = models.PositiveSmallIntegerField(null=True, blank=True)
    reps = models.PositiveSmallIntegerField(null=True, blank=True)
    duration_seconds = models.PositiveIntegerField(null=True, blank=True)
    rest_seconds = models.PositiveIntegerField(default=30)
    notes = models.CharField(max_length=500, blank=True)
    order = models.PositiveSmallIntegerField(default=0)
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = 'Program Item'
        verbose_name_plural = 'Program Items'
        ordering = ['order']

    def __str__(self):
        return f'{self.exercise.name} in {self.program}'
