from django.contrib import admin
from .models import ExerciseProgram, ProgramItem


class ProgramItemInline(admin.TabularInline):
    model = ProgramItem
    extra = 0
    raw_id_fields = ['exercise']


@admin.register(ExerciseProgram)
class ExerciseProgramAdmin(admin.ModelAdmin):
    list_display = ['patient', 'program_type', 'name', 'assigned_date', 'is_active']
    list_filter = ['program_type', 'is_active']
    inlines = [ProgramItemInline]
    raw_id_fields = ['patient', 'therapist', 'appointment']
