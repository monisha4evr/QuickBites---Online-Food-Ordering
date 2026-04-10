from rest_framework import serializers
from .models import Order, OrderItem, OrderHistory


class OrderItemSerializer(serializers.ModelSerializer):
    menu_item_name = serializers.CharField(
        source="menu_item.name",
        read_only=True
    )

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "menu_item",
            "menu_item_name",
            "quantity",
            "price",
            "total_price"
        ]
        read_only_fields = [
            "price",
            "total_price"
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    restaurant_name = serializers.CharField(source="restaurant.name", read_only=True)
    #customer_name = serializers.CharField(source="user.username", read_only=True)
    coupon_code = serializers.CharField(source="coupon.code", read_only=True)
    customer_name = serializers.CharField(source="user.name", read_only=True)
    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "user",
            "customer_name",
            "restaurant",
            "restaurant_name",
            "coupon",
            "coupon_code",
            "total_price",
            "discount_amount",
            "delivery_fee",
            "final_amount",
            "notes",
            "status",
            "payment_method",
            "payment_status",
            "address",
            "items",
            "created_at",
            "updated_at"
        ]

        read_only_fields = [
            "order_number",
            "total_price",
            "discount_amount",
            "final_amount",
            "status",
            "payment_status",
            "user"
        ]

class OrderHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderHistory
        fields = "__all__"
        read_only_fields = ["created_at"]