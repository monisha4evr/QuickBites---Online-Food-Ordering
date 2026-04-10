import random
import string

from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated,IsAdminUser
from rest_framework.response import Response
from rest_framework import status
from datetime import datetime

from cart.models import Cart
from .models import Order, OrderItem, OrderHistory
from .serializers import OrderSerializer
from django.utils import timezone

def generate_order_number():
    return f"ORD{timezone.now().strftime('%Y%m%d%H%M%S')}"

def generate_order_number_old():
    prefix = "ORD"
    random_part = "".join(random.choices(string.digits, k=8))
    return f"{prefix}{random_part}"


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_order_from_cart(request):
    user = request.user
    address = request.data.get("address", "").strip()
    notes = request.data.get("notes", "").strip()
    payment_method = request.data.get("payment_method", "").strip()

    if not address:
        return Response(
            {"error": "Address is required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if payment_method not in ["cod", "online"]:
        return Response(
            {"error": "Valid payment_method is required (cod or online)"},
            status=status.HTTP_400_BAD_REQUEST
        )

    cart = Cart.objects.filter(user=user).first()

    if not cart:
        return Response(
            {"error": "Cart not found"},
            status=status.HTTP_400_BAD_REQUEST
        )

    cart_items = cart.items.all()

    if not cart_items.exists():
        return Response(
            {"error": "Cart is empty"},
            status=status.HTTP_400_BAD_REQUEST
        )

    with transaction.atomic():
        order_number = generate_order_number()

        while Order.objects.filter(order_number=order_number).exists():
            order_number = generate_order_number()

        order = Order.objects.create(
            order_number=order_number,
            user=user,
            restaurant=cart.restaurant,
            coupon=cart.coupon,
            total_price=cart.total_price,
            discount_amount=cart.discount_amount,
            delivery_fee=cart.delivery_fee,
            final_amount=cart.final_total,
            notes=notes,
            payment_method=payment_method,
            payment_status="pending" if payment_method == "online" else "pending",
            address=address,
            status="placed",
        )

        order_items = []
        for cart_item in cart_items:
            order_items.append(
                OrderItem(
                    order=order,
                    menu_item=cart_item.menu_item,
                    quantity=cart_item.quantity,
                    price=cart_item.price,
                    total_price=cart_item.total_price,
                )
            )

        OrderItem.objects.bulk_create(order_items)

        OrderHistory.objects.create(
            order=order,
            status="placed"
        )

        cart.items.all().delete()
        cart.total_price = 0
        cart.discount_amount = 0
        cart.delivery_fee = 0
        cart.coupon = None
        cart.save()

    serializer = OrderSerializer(order)
    return Response(
        {
            "message": "Order placed successfully",
            "data": serializer.data
        },
        status=status.HTTP_201_CREATED
    )
    
    
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_orders(request):
    orders = Order.objects.filter(user=request.user).order_by("-created_at")
    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def order_details(request, id):
    order = get_object_or_404(Order, id=id, user=request.user)
    serializer = OrderSerializer(order)
    return Response(serializer.data, status=status.HTTP_200_OK)


from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Order, OrderHistory
from .serializers import OrderSerializer


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def restaurant_orders(request):
    orders = Order.objects.filter(
        restaurant__user=request.user
    ).order_by("-created_at")

    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def restaurant_order_detail(request, id):
    order = get_object_or_404(
        Order,
        id=id,
        restaurant__user=request.user
    )

    serializer = OrderSerializer(order)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def update_order_status(request, id):
    order = get_object_or_404(
        Order,
        id=id,
        restaurant__user=request.user
    )

    new_status = request.data.get("status", "").strip().lower()

    allowed_transitions = {
        "placed": ["confirmed", "cancelled"],
        "confirmed": ["preparing", "cancelled"],
        "preparing": ["ready", "cancelled"],
        "ready": ["partner_assigned", "picked_up", "out_for_delivery", "cancelled"],
        "partner_assigned": ["picked_up", "cancelled"],
        "picked_up": ["out_for_delivery"],
        "out_for_delivery": ["delivered"],
        "delivered": [],
        "cancelled": [],
    }

    current_status = order.status

    if current_status not in allowed_transitions:
        return Response(
            {"error": "Current order status is invalid"},
            status=status.HTTP_400_BAD_REQUEST
        )

    valid_next_statuses = allowed_transitions[current_status]

    if new_status not in valid_next_statuses:
        return Response(
            {
                "error": f"Invalid status transition. You can move from '{current_status}' only to: {', '.join(valid_next_statuses) if valid_next_statuses else 'no further status'}"
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    order.status = new_status
    order.save(update_fields=["status", "updated_at"])

    OrderHistory.objects.create(
        order=order,
        status=new_status
    )

    serializer = OrderSerializer(order)
    return Response(
        {
            "message": "Order status updated successfully",
            "data": serializer.data
        },
        status=status.HTTP_200_OK
    )
    
@api_view(["GET"])
@permission_classes([IsAuthenticated, IsAdminUser])
def admin_order_list(request):
    orders = Order.objects.select_related(
        "user",
        "restaurant",
        "coupon"
    ).prefetch_related("items").order_by("-created_at")

    restaurant_id = request.query_params.get("restaurant")
    status_filter = request.query_params.get("status")
    from_date = request.query_params.get("from_date")
    to_date = request.query_params.get("to_date")

    if restaurant_id:
        orders = orders.filter(restaurant_id=restaurant_id)

    if status_filter:
        orders = orders.filter(status=status_filter)

    if from_date:
        try:
            from_date_obj = datetime.strptime(from_date, "%Y-%m-%d").date()
            orders = orders.filter(created_at__date__gte=from_date_obj)
        except ValueError:
            return Response(
                {"error": "Invalid from_date format. Use YYYY-MM-DD"},
                status=status.HTTP_400_BAD_REQUEST
            )

    if to_date:
        try:
            to_date_obj = datetime.strptime(to_date, "%Y-%m-%d").date()
            orders = orders.filter(created_at__date__lte=to_date_obj)
        except ValueError:
            return Response(
                {"error": "Invalid to_date format. Use YYYY-MM-DD"},
                status=status.HTTP_400_BAD_REQUEST
            )

    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)