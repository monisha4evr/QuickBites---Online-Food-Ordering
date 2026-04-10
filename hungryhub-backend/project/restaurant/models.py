from django.db import models
from django.conf import settings
# Create your models here.

class PartnerRequest(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    )

    owner_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    mobile = models.CharField(max_length=15, unique=True, null=True, blank=True)
    restaurant_name = models.CharField(max_length=100)
    city = models.CharField(max_length=50)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    approved_at = models.DateTimeField(null=True, blank=True)
    rejected_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.restaurant_name


class Restaurant(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='restaurants',
        null=True,
        blank=True,
    )

    name = models.CharField(max_length=100)

    city = models.CharField(max_length=50)
    email = models.EmailField(max_length=50)
    phone = models.CharField(max_length=15, blank=True, null=True)

    description = models.TextField(blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    pincode = models.CharField(max_length=10, blank=True, null=True)

    is_veg_only = models.BooleanField(default=False)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending"
    )

    is_active = models.BooleanField(default=True)
    is_deleted = models.BooleanField(default=False)

    approved_at = models.DateTimeField(null=True, blank=True)
    rejected_at = models.DateTimeField(null=True, blank=True)

    rating = models.DecimalField(max_digits=2, decimal_places=1, default=0)
    total_reviews = models.IntegerField(default=0)

    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    image = models.FileField(upload_to='restaurant/', null=True, blank=True)
    logo = models.ImageField(upload_to='restaurant/logos/', null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

   

    def __str__(self):
        return self.name

    class Meta:
        indexes = [
            models.Index(fields=['city']),
            models.Index(fields=['status']),
            models.Index(fields=['is_active']),
        ]

"""       
class RestaurantDetails(models.Model):
    restaurant = models.OneToOneField(
        Restaurant,
        on_delete=models.CASCADE,
        related_name="details"
    )

    pan_no = models.CharField(max_length=20, null=True, blank=True)
    fssai_registration_no = models.CharField(max_length=20, null=True, blank=True)
    bank_acc_no = models.CharField(max_length=20, null=True, blank=True)
    account_holder_name = models.CharField(max_length=50, null=True, blank=True)
    ifsc_code = models.CharField(max_length=20, null=True, blank=True)
    account_type = models.CharField(max_length=20, default="savings")
    
    is_veg_restaurant=models.BooleanField(default=False)
    menu = models.FileField(upload_to="restaurants/", null=True, blank=True)
    restaurant_image = models.FileField(upload_to="restaurants/", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.restaurant.name
  """

from django.db import models
from django.conf import settings

class Category(models.Model):
    restaurant = models.ForeignKey(
        'Restaurant',
        on_delete=models.CASCADE,
        related_name='categories'
    )

    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    is_veg = models.BooleanField(default=False)
    display_order = models.IntegerField(default=0)
    image = models.FileField(upload_to='categories/', null=True, blank=True)
    
    is_active = models.BooleanField(default=True)
    is_deleted = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['restaurant', 'name'],
                name='unique_category_per_restaurant'
            )
        ]

    def __str__(self):
        return f"{self.name} ({self.restaurant.name})"
    
class MenuItem(models.Model):
    restaurant=models.ForeignKey(
        'Restaurant',
        on_delete=models.CASCADE,
        related_name='menu_items'
    )
    category=models.ForeignKey(
        'Category',
        on_delete=models.CASCADE,
        related_name="menu_items"
    )
    name=models.CharField(max_length=255)
    description=models.TextField()
    price=models.DecimalField(max_digits=8,decimal_places=2,default=0.00)
    is_veg=models.BooleanField(default=False)
    is_available=models.BooleanField(default=True)
    menu_image=models.FileField(upload_to="menuitems/",null=True,blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='menu_items_created'
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='menu_items_updated'
    )
    
    class Meta:
        constraints=[models.UniqueConstraint(
            fields=['name','category'],
            name='unique_menuitem_per_category_and_restaurant'
            )
        ]
        
        