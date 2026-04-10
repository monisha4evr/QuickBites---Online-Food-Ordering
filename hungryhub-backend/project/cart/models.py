from django.db import models
from django.conf import settings


class Cart(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )
    restaurant = models.ForeignKey(
        'restaurant.Restaurant',
        on_delete=models.CASCADE
    )

    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    coupon = models.ForeignKey(
        'Coupon',
        null=True,
        blank=True,
        on_delete=models.SET_NULL
    )

    discount_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    delivery_fee = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def update_total(self):
        total = sum(
            item.price * item.quantity for item in self.items.all()
        )
        self.total_price = total
        self.save(update_fields=['total_price'])

    @property
    def final_total(self):
        total = self.total_price - self.discount_amount + self.delivery_fee
        return max(total, 0)  # avoid negative

    def __str__(self):
        return f"Cart - {self.user}"


class CartItem(models.Model):
    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name='items'
    )
    menu_item = models.ForeignKey(
        'restaurant.MenuItem',
        on_delete=models.CASCADE
    )

    quantity = models.PositiveIntegerField(default=1)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )  # snapshot price

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('cart', 'menu_item')
        indexes = [
            models.Index(fields=['cart']),
            models.Index(fields=['menu_item']),
        ]

    def __str__(self):
        return f"{self.menu_item} x {self.quantity}"

    @property
    def total_price(self):
        return self.price * self.quantity

    def save(self, *args, **kwargs):
        # freeze price from MenuItem
        if not self.price:
            self.price = self.menu_item.price

        super().save(*args, **kwargs)

        # update cart total
        self.cart.update_total()

    def delete(self, *args, **kwargs):
        cart = self.cart
        super().delete(*args, **kwargs)
        cart.update_total()
        
class Coupon(models.Model):
    COUPON_TYPE_CHOICES = (
        ('flat', 'Flat'),
        ('percentage', 'Percentage'),
    )

    code = models.CharField(max_length=50, unique=True)

    coupon_type = models.CharField(
        max_length=20,
        choices=COUPON_TYPE_CHOICES
    )

    discount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        help_text="Flat amount or percentage"
    )

    min_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    max_discount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )  # useful for percentage coupons

    usage_limit = models.PositiveIntegerField(default=1)
    used_count = models.PositiveIntegerField(default=0)
    user_usage_limit = models.PositiveIntegerField(default=1)
    is_active = models.BooleanField(default=True)

    valid_from = models.DateTimeField()
    valid_to = models.DateTimeField()

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.code