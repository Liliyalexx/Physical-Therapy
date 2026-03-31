from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BodyRegionViewSet, ExerciseCategoryViewSet, ExerciseViewSet

router = DefaultRouter()
router.register('exercises/body-regions', BodyRegionViewSet, basename='body-regions')
router.register('exercises/categories', ExerciseCategoryViewSet, basename='exercise-categories')
router.register('exercises', ExerciseViewSet, basename='exercises')

urlpatterns = [
    path('', include(router.urls)),
]
