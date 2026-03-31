from rest_framework import serializers
from .models import TestResult, TestMetric


class TestMetricSerializer(serializers.ModelSerializer):
    class Meta:
        model = TestMetric
        fields = ['id', 'label', 'value', 'unit']
        read_only_fields = ['id']


class TestResultSerializer(serializers.ModelSerializer):
    stage_display = serializers.CharField(source='get_stage_display', read_only=True)
    metrics = TestMetricSerializer(many=True, required=False)

    class Meta:
        model = TestResult
        fields = [
            'id', 'stage', 'stage_display', 'test_date',
            'pain_score', 'mobility_score', 'strength_score', 'functional_score',
            'notes', 'metrics', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def create(self, validated_data):
        metrics_data = validated_data.pop('metrics', [])
        result = TestResult.objects.create(**validated_data)
        for m in metrics_data:
            TestMetric.objects.create(result=result, **m)
        return result

    def update(self, instance, validated_data):
        metrics_data = validated_data.pop('metrics', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if metrics_data is not None:
            instance.metrics.all().delete()
            for m in metrics_data:
                TestMetric.objects.create(result=instance, **m)
        return instance
