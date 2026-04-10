from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.conf import settings

class UserManager(BaseUserManager):
    def create_user(self, email, name, phone, password=None):
        if not email:
            raise ValueError("Email is required")

        email = self.normalize_email(email)

        user = self.model(
            email=email,
            name=name,
            phone=phone,
        )
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, name, phone, password=None):
        user = self.create_user(email, name, phone, password)

        user.is_staff = True
        user.is_superuser = True
        user.is_verified = True

        user.save(using=self._db)
        return user

ROLE_CHOICES = [
    ('customer', 'Customer'),
    ('admin', 'Admin'),
    ('restaurant_owner', 'Restaurant Owner'),
    ('delivery', 'Delivery Partner'),
]

class User(AbstractBaseUser, PermissionsMixin):
    id = models.BigAutoField(primary_key=True)

    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=15, unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='customer')
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_verified = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name', 'phone']

    def __str__(self):
        return self.email
    
class Address(models.Model):
    class Meta:
        constraints=[
            models.UniqueConstraint(
                fields=['user', 'house_no', 'street', 'city', 'pincode'],
                name='unique_user_address'
            )
        ]
    user=models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="addresses"
    )
    house_no=models.CharField(max_length=100)
    floor_no=models.IntegerField(blank=True,null=True)
    street=models.CharField(max_length=50)
    city=models.CharField(max_length=100)
    pincode=models.CharField(max_length=10)
    is_default=models.BooleanField(default=False)
    created_at=models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return self.city
    