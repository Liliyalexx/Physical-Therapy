from celery import shared_task
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


@shared_task
def send_invite_email(invite_token, patient_email, patient_name, therapist_name):
    from django.core.mail import send_mail
    deep_link = f'{settings.FRONTEND_URL}register?token={invite_token}'
    subject = f'You have been invited to PhysioFlow by {therapist_name}'
    message = (
        f'Hello {patient_name},\n\n'
        f'{therapist_name} has invited you to join PhysioFlow — '
        f'your personalised physical therapy platform.\n\n'
        f'Download the app and use this link to register:\n{deep_link}\n\n'
        f'This link expires in 7 days.\n\n'
        f'— The PhysioFlow Team'
    )
    html_message = f"""
    <html><body style="font-family: Arial, sans-serif; color: #1C2B36; max-width: 600px; margin: 0 auto;">
      <div style="background:#1A4A6B; padding: 24px; text-align: center;">
        <h1 style="color: white; margin: 0;">PhysioFlow</h1>
        <p style="color: #2DB4D5; margin: 4px 0;">Your recovery, guided.</p>
      </div>
      <div style="padding: 32px 24px;">
        <h2>Hello {patient_name},</h2>
        <p><strong>{therapist_name}</strong> has invited you to join PhysioFlow —
        your personalised physical therapy management platform.</p>
        <p>Track your exercises, view your test results, and stay connected with your therapist.</p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="{deep_link}"
             style="background:#2DB4D5; color:white; padding:14px 28px; border-radius:8px;
                    text-decoration:none; font-weight:bold; font-size:16px;">
            Accept Invitation
          </a>
        </div>
        <p style="color: #888; font-size: 12px;">This link expires in 7 days.</p>
      </div>
    </body></html>
    """
    try:
        send_mail(subject, message, settings.DEFAULT_FROM_EMAIL,
                  [patient_email], html_message=html_message, fail_silently=False)
    except Exception as e:
        logger.error(f'Failed to send invite email to {patient_email}: {e}')


@shared_task
def send_appointment_reminders():
    """Runs daily. Sends reminders for appointments within the next 24 hours."""
    from django.utils import timezone
    from datetime import timedelta
    from apps.appointments.models import Appointment
    from .models import Notification

    now = timezone.now()
    window_end = now + timedelta(hours=24)

    appointments = Appointment.objects.filter(
        scheduled_at__gte=now,
        scheduled_at__lte=window_end,
        status=Appointment.SCHEDULED,
        reminder_sent=False,
    ).select_related('patient__user', 'therapist__user')

    for appointment in appointments:
        patient_user = appointment.patient.user
        if patient_user:
            notif = Notification.objects.create(
                recipient=patient_user,
                notification_type=Notification.APPOINTMENT_REMINDER,
                title='Appointment Tomorrow',
                body=(f'Reminder: You have an appointment with '
                      f'{appointment.therapist.user.full_name} '
                      f'on {appointment.scheduled_at.strftime("%B %d at %I:%M %p")}.'),
                related_object_id=str(appointment.id),
            )
            if patient_user.expo_push_token:
                send_expo_push_notification.delay(
                    patient_user.expo_push_token,
                    notif.title,
                    notif.body,
                )
                notif.push_sent = True
                notif.save()

        appointment.reminder_sent = True
        appointment.save(update_fields=['reminder_sent'])

    logger.info(f'Sent {appointments.count()} appointment reminders.')


@shared_task
def send_expo_push_notification(expo_token, title, body, data=None):
    """Send a push notification via the Expo Push API."""
    import urllib.request
    import json as json_lib

    if not expo_token or not expo_token.startswith('ExponentPushToken'):
        return

    payload = json_lib.dumps({
        'to': expo_token,
        'title': title,
        'body': body,
        'data': data or {},
        'sound': 'default',
    }).encode('utf-8')

    req = urllib.request.Request(
        'https://exp.host/--/api/v2/push/send',
        data=payload,
        headers={'Content-Type': 'application/json', 'Accept': 'application/json'},
        method='POST',
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            response_data = json_lib.loads(resp.read())
            if response_data.get('data', {}).get('status') == 'error':
                logger.error(f'Push notification error: {response_data}')
    except Exception as e:
        logger.error(f'Failed to send push notification: {e}')


@shared_task
def create_and_push_notification(recipient_id, notification_type, title, body, related_id=''):
    """Create a Notification record and push it via Expo and WebSocket."""
    from apps.accounts.models import CustomUser
    from .models import Notification
    from channels.layers import get_channel_layer
    from asgiref.sync import async_to_sync

    try:
        recipient = CustomUser.objects.get(id=recipient_id)
    except CustomUser.DoesNotExist:
        return

    notif = Notification.objects.create(
        recipient=recipient,
        notification_type=notification_type,
        title=title,
        body=body,
        related_object_id=related_id,
    )

    # Push via WebSocket (if user is connected)
    channel_layer = get_channel_layer()
    if channel_layer:
        try:
            async_to_sync(channel_layer.group_send)(
                f'notifications_{recipient_id}',
                {
                    'type': 'notification_message',
                    'id': str(notif.id),
                    'notification_type': notification_type,
                    'title': title,
                    'body': body,
                    'created_at': notif.created_at.isoformat(),
                }
            )
        except Exception as e:
            logger.warning(f'WS push failed: {e}')

    # Push via Expo
    if recipient.expo_push_token:
        send_expo_push_notification.delay(recipient.expo_push_token, title, body)
        notif.push_sent = True
        notif.save(update_fields=['push_sent'])
