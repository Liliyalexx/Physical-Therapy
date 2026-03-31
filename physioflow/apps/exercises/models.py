import uuid
from django.db import models


class BodyRegion(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    icon_name = models.CharField(max_length=50, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        verbose_name = 'Body Region'
        verbose_name_plural = 'Body Regions'
        ordering = ['sort_order', 'name']

    def __str__(self):
        return self.name


class ExerciseCategory(models.Model):
    body_region = models.ForeignKey(BodyRegion, on_delete=models.CASCADE, related_name='categories')
    name = models.CharField(max_length=150)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Exercise Category'
        verbose_name_plural = 'Exercise Categories'
        ordering = ['body_region__sort_order', 'name']

    def __str__(self):
        return f'{self.body_region.name} — {self.name}'


class Exercise(models.Model):
    BEGINNER = 'beginner'
    INTERMEDIATE = 'intermediate'
    ADVANCED = 'advanced'
    DIFFICULTY_CHOICES = [
        (BEGINNER, 'Beginner'),
        (INTERMEDIATE, 'Intermediate'),
        (ADVANCED, 'Advanced'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category = models.ForeignKey(ExerciseCategory, on_delete=models.CASCADE, related_name='exercises')
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    instructions = models.TextField(blank=True)
    video_url = models.URLField(blank=True)
    image = models.ImageField(upload_to='exercises/', null=True, blank=True)
    sets = models.PositiveSmallIntegerField(null=True, blank=True)
    reps = models.PositiveSmallIntegerField(null=True, blank=True)
    duration_seconds = models.PositiveIntegerField(null=True, blank=True)
    difficulty = models.CharField(max_length=15, choices=DIFFICULTY_CHOICES, default=BEGINNER)
    equipment_needed = models.CharField(max_length=200, blank=True)
    is_active = models.BooleanField(default=True)
    is_global = models.BooleanField(default=True)
    created_by = models.ForeignKey(
        'accounts.CustomUser',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_exercises',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Exercise'
        verbose_name_plural = 'Exercises'
        ordering = ['category__body_region__sort_order', 'name']

    def __str__(self):
        return self.name
