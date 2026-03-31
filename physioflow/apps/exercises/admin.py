from django.contrib import admin
from .models import BodyRegion, ExerciseCategory, Exercise


@admin.register(BodyRegion)
class BodyRegionAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'icon_name', 'sort_order']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(ExerciseCategory)
class ExerciseCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'body_region', 'slug']
    list_filter = ['body_region']
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ['name']


@admin.register(Exercise)
class ExerciseAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'difficulty', 'is_global', 'is_active']
    list_filter = ['difficulty', 'is_global', 'is_active', 'category__body_region']
    search_fields = ['name', 'description']
    raw_id_fields = ['created_by']
