from django.db import models
from django.conf import settings


STATUS_CHOICES = [
    ('placed', "ORDER PLACED"),
    ('confirmed', "RESTAURANT CONFIRMED"),
    ('preparing', "ORDER PREPARING/COOKING"),
    ('ready', "ORDER READY"),
    ('partner_assigned', "DELIVERY PARTNER ASSIGNED"),
    ('picked_up', "ORDER PICKED UP"),
    ('out_for_delivery', "OUT FOR DELIVERY"),
    ('delivered', "DELIVERED"),
    ('cancelled', "CANCELLED"),
]

PAYMENT_CHOICES = [
    ('pending', 'PENDING'),
    ('success', 'SUCCESS'),
    ('failure', 'FAILURE'),
]


class Order(models.Model):
    order_number = models.CharField(max_length=20, unique=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )

    restaurant = models.ForeignKey(
        'restaurant.Restaurant',
        on_delete=models.CASCADE
    )

    coupon = models.ForeignKey(
        'cart.Coupon',
        null=True,
        blank=True,
        on_delete=models.SET_NULL
    )

    total_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    delivery_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    final_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    notes = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='placed')
    razorpay_order_id = models.CharField(max_length=100, null=True, blank=True)
    razorpay_payment_id = models.CharField(max_length=100, null=True, blank=True)
    payment_method = models.CharField(
        max_length=20,
        choices=[
            ('cod', 'Cash on Delivery'),
            ('online', 'Online Payment')
        ]
    )
    payment_status = models.CharField(max_length=30, choices=PAYMENT_CHOICES, default='pending')

    address = models.TextField(null=True, blank=True)  # 🔥 useful addition

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Order #{self.id} - {self.user}"


class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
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

    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        #  validation
        if self.quantity <= 0:
            raise ValueError("Quantity must be greater than 0")

        #  auto calculation
        if self.price is not None:
            self.total_price = self.price * self.quantity
        else:
            self.total_price = 0

        super().save(*args, **kwargs)

    class Meta:
        unique_together = ('order', 'menu_item')
        indexes = [
            models.Index(fields=['order']),
            models.Index(fields=['menu_item']),
        ]

    def __str__(self):
        return f"{self.menu_item} x {self.quantity}"

class OrderHistory(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='history'
    )

    status = models.CharField(max_length=30)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.order.id} - {self.status}"