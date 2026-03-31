from django.contrib import admin
from .models import TestResult, TestMetric


class TestMetricInline(admin.TabularInline):
    model = TestMetric
    extra = 0


@admin.register(TestResult)
class TestResultAdmin(admin.ModelAdmin):
    list_display = ['patient', 'stage', 'test_date', 'pain_score', 'mobility_score']
    list_filter = ['stage']
    inlines = [TestMetricInline]
    raw_id_fields = ['patient', 'therapist']
