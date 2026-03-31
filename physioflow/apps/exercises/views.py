from rest_framework import viewsets, permissions
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter

from .models import BodyRegion, ExerciseCategory, Exercise
from .serializers import BodyRegionSerializer, ExerciseCategorySerializer, ExerciseSerializer, ExerciseListSerializer
from apps.patients.permissions import IsTherapist


class BodyRegionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = BodyRegion.objects.all()
    serializer_class = BodyRegionSerializer
    permission_classes = [permissions.IsAuthenticated]


class ExerciseCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ExerciseCategory.objects.select_related('body_region').all()
    serializer_class = ExerciseCategorySerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['body_region__slug', 'body_region']


class ExerciseViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ['category', 'difficulty', 'is_global']
    search_fields = ['name', 'description', 'equipment_needed']

    def get_queryset(self):
        return Exercise.objects.filter(is_active=True).select_related(
            'category', 'category__body_region'
        )

    def get_serializer_class(self):
        if self.action == 'list':
            return ExerciseListSerializer
        return ExerciseSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user, is_global=False)

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTherapist()]
        return [permissions.IsAuthenticated()]
