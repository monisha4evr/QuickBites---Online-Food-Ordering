from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from django.core.mail import send_mail
from django.conf import settings

def generate_password_setup_link(user):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)

    # frontend இல்லனா temporary backend endpoint link use பண்ணலாம்
    # later frontend URL replace பண்ணிக்கலாம்
    return f"http://127.0.0.1:8000/auth/set-password/{uid}/{token}/"

def send_partner_approval_email(user, restaurant_name, setup_link):
    subject = "Your restaurant partner account has been approved"
    message = f"""
        Hi {user.first_name or user.username},

        Your partner request for "{restaurant_name}" has been approved.

        Please set your password using the link below:
        {setup_link}

        After setting your password, you can log in using this email:
        {user.email}

        Thanks,
        Team
        """
    send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=False,
    )