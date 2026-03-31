from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path('admin/', admin.site.urls),

    # API v1
    path('api/v1/auth/', include('apps.accounts.urls')),
    path('api/v1/clinics/', include('apps.clinics.urls')),
    path('api/v1/', include('apps.patients.urls')),
    path('api/v1/', include('apps.exercises.urls')),
    path('api/v1/', include('apps.programs.urls')),
    path('api/v1/', include('apps.appointments.urls')),
    path('api/v1/', include('apps.assessments.urls')),
    path('api/v1/', include('apps.chat.urls')),
    path('api/v1/', include('apps.notifications.urls')),

    # API docs
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
