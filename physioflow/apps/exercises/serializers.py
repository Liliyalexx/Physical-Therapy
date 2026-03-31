from rest_framework import serializers
from .models import BodyRegion, ExerciseCategory, Exercise


class BodyRegionSerializer(serializers.ModelSerializer):
    class Meta:
        model = BodyRegion
        fields = ['id', 'name', 'slug', 'icon_name', 'sort_order']


class ExerciseCategorySerializer(serializers.ModelSerializer):
    body_region = BodyRegionSerializer(read_only=True)
    exercise_count = serializers.SerializerMethodField()

    class Meta:
        model = ExerciseCategory
        fields = ['id', 'name', 'slug', 'description', 'body_region', 'exercise_count']

    def get_exercise_count(self, obj):
        return obj.exercises.filter(is_active=True).count()


class ExerciseSerializer(serializers.ModelSerializer):
    category = ExerciseCategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=ExerciseCategory.objects.all(), source='category', write_only=True
    )

    class Meta:
        model = Exercise
        fields = [
            'id', 'name', 'description', 'instructions', 'video_url', 'image',
            'sets', 'reps', 'duration_seconds', 'difficulty', 'equipment_needed',
            'is_active', 'is_global', 'category', 'category_id', 'created_at',
        ]
        read_only_fields = ['id', 'is_global', 'created_at']


class ExerciseListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    body_region_name = serializers.CharField(source='category.body_region.name', read_only=True)

    class Meta:
        model = Exercise
        fields = [
            'id', 'name', 'difficulty', 'sets', 'reps', 'duration_seconds',
            'equipment_needed', 'image', 'category_name', 'body_region_name',
        ]
