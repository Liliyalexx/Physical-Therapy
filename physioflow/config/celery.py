import os
from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')

app = Celery('physioflow')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()

# Periodic tasks
app.conf.beat_schedule = {
    'send-appointment-reminders-daily': {
        'task': 'apps.notifications.tasks.send_appointment_reminders',
        'schedule': 3600.0 * 8,  # every 8 hours
    },
}
