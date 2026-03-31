from rest_framework import serializers
from django.utils import timezone
from .models import ExerciseProgram, ProgramItem
from apps.exercises.serializers import ExerciseListSerializer


class ProgramItemSerializer(serializers.ModelSerializer):
    exercise_detail = ExerciseListSerializer(source='exercise', read_only=True)
    exercise_id = serializers.UUIDField(write_only=True)

    class Meta:
        model = ProgramItem
        fields = [
            'id', 'exercise_id', 'exercise_detail', 'sets', 'reps',
            'duration_seconds', 'rest_seconds', 'notes', 'order',
            'completed', 'completed_at',
        ]
        read_only_fields = ['id', 'completed', 'completed_at']

    def validate_exercise_id(self, value):
        from apps.exercises.models import Exercise
        if not Exercise.objects.filter(id=value, is_active=True).exists():
            raise serializers.ValidationError('Exercise not found.')
        return value

    def create(self, validated_data):
        exercise_id = validated_data.pop('exercise_id')
        from apps.exercises.models import Exercise
        validated_data['exercise'] = Exercise.objects.get(id=exercise_id)
        return super().create(validated_data)


class ExerciseProgramSerializer(serializers.ModelSerializer):
    items = ProgramItemSerializer(many=True, read_only=True)
    program_type_display = serializers.CharField(source='get_program_type_display', read_only=True)
    items_write = ProgramItemSerializer(many=True, write_only=True, required=False)

    class Meta:
        model = ExerciseProgram
        fields = [
            'id', 'program_type', 'program_type_display', 'name', 'notes',
            'assigned_date', 'is_active', 'created_at', 'items', 'items_write',
        ]
        read_only_fields = ['id', 'assigned_date', 'created_at']

    def create(self, validated_data):
        items_data = validated_data.pop('items_write', [])
        program = ExerciseProgram.objects.create(**validated_data)
        for i, item_data in enumerate(items_data):
            exercise_id = item_data.pop('exercise_id')
            from apps.exercises.models import Exercise
            ProgramItem.objects.create(
                program=program,
                exercise=Exercise.objects.get(id=exercise_id),
                order=i,
                **item_data
            )
        return program


class MarkItemCompleteSerializer(serializers.Serializer):
    completed = serializers.BooleanField()
