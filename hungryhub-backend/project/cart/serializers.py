from rest_framework import serializers
from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    total_price = serializers.ReadOnlyField()
    menu_item_name = serializers.CharField(source='menu_item.name', read_only=True)

    class Meta:
        model = CartItem
        fields = [
            'id',
            'menu_item',
            'menu_item_name',
            'quantity',
            'price',
            'total_price'
        ]
        read_only_fields = ['price', 'total_price']


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    final_total = serializers.SerializerMethodField()
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)

    class Meta:
        model = Cart
        fields = [
            'id',
            'user',
            'restaurant',
            'restaurant_name',
            'total_price',
            'discount_amount',
            'delivery_fee',
            'final_total',
            'items',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['total_price', 'user']

    def get_final_total(self, obj):
        return obj.final_total