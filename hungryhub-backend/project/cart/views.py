from django.shortcuts import get_object_or_404
from .models import Cart, CartItem,Coupon
from restaurant.models import MenuItem
from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from django.db.models import F, Sum
from .serializers import CartSerializer, CartItemSerializer
from django.utils import timezone


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def cart_details(request):
    cart = Cart.objects.filter(user=request.user).first()

    if not cart:
        return Response({"message": "Cart is empty"}, status=status.HTTP_200_OK)

    return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)



@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    user = request.user
    menu_item_id = request.data.get('menu_item')

    try:
        quantity = int(request.data.get('quantity', 1))
    except (TypeError, ValueError):
        return Response(
            {"error": "Quantity must be a valid number"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if quantity <= 0:
        return Response(
            {"error": "Quantity must be greater than 0"},
            status=status.HTTP_400_BAD_REQUEST
        )

    menu_item = get_object_or_404(
        MenuItem,
        id=menu_item_id,
        is_available=True,
        restaurant__is_active=True,
        restaurant__is_deleted=False
    )
    restaurant = menu_item.restaurant

    cart = Cart.objects.filter(user=user).first()

    if cart:
        if cart.restaurant != restaurant:
            return Response(
                {"error": "Your cart contains items from another restaurant"},
                status=status.HTTP_400_BAD_REQUEST
            )
    else:
        cart = Cart.objects.create(user=user, restaurant=restaurant)

    cart_item = CartItem.objects.filter(cart=cart, menu_item=menu_item).first()

    if cart_item:
        cart_item.quantity += quantity
        cart_item.save()
    else:
        CartItem.objects.create(
            cart=cart,
            menu_item=menu_item,
            quantity=quantity,
            price=menu_item.price
        )

    cart.refresh_from_db()
    return Response(
        {
            "message": "Item added to cart successfully",
            "data": CartSerializer(cart).data
        },
        status=status.HTTP_200_OK
    )


@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def cart_update(request, id):
    cart_item = get_object_or_404(
        CartItem,
        id=id,
        cart__user=request.user
    )

    quantity = request.data.get('quantity')

    if quantity is None:
        return Response(
            {"error": "Quantity is required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        quantity = int(quantity)
    except (TypeError, ValueError):
        return Response(
            {"error": "Quantity must be a valid number"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if quantity <= 0:
        return Response(
            {"error": "Quantity must be greater than 0"},
            status=status.HTTP_400_BAD_REQUEST
        )

    cart_item.quantity = quantity
    cart_item.save()

    cart = cart_item.cart
    cart.refresh_from_db()

    return Response({
        "message": "Cart item updated",
        "item": CartItemSerializer(cart_item).data,
        "cart_total": cart.total_price,
        "final_total": cart.final_total
    }, status=status.HTTP_200_OK)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def cart_delete(request, id):
    cart_item = get_object_or_404(
        CartItem,
        id=id,
        cart__user=request.user
    )

    cart = cart_item.cart
    cart_item.delete()

    if not cart.items.exists():
        cart.delete()
        return Response(
            {"message": "Item removed. Cart is now empty"},
            status=status.HTTP_200_OK
        )

    return Response(
        {"message": "Item removed from cart"},
        status=status.HTTP_200_OK
    )



@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def clear_cart(request):
    cart = Cart.objects.filter(user=request.user).first()
    if not cart:
        return Response({"message": "Cart already empty"}, status=status.HTTP_200_OK)

    cart.items.all().delete()
    cart.total_price = 0
    cart.discount_amount = 0
    cart.coupon = None
    cart.save()

    return Response({"message": "Cart cleared successfully"}, status=status.HTTP_200_OK)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def apply_coupon(request):
    code = request.data.get('code', '').strip()
    cart = Cart.objects.filter(user=request.user).first()

    if not cart:
        return Response({"error": "Cart not found"}, status=status.HTTP_400_BAD_REQUEST)

    if not code:
        return Response({"error": "Coupon code is required"}, status=status.HTTP_400_BAD_REQUEST)

    coupon = Coupon.objects.filter(code=code).first()

    if not coupon:
        return Response({"error": "Invalid coupon"}, status=status.HTTP_400_BAD_REQUEST)

    if not coupon.is_active:
        return Response({"error": "Coupon inactive"}, status=status.HTTP_400_BAD_REQUEST)

    now = timezone.now()
    if not (coupon.valid_from <= now <= coupon.valid_to):
        return Response({"error": "Coupon expired"}, status=status.HTTP_400_BAD_REQUEST)

    if coupon.used_count >= coupon.usage_limit:
        return Response({"error": "Coupon usage limit reached"}, status=status.HTTP_400_BAD_REQUEST)

    if cart.total_price < coupon.min_amount:
        return Response({"error": "Minimum amount not reached"}, status=status.HTTP_400_BAD_REQUEST)

    if coupon.coupon_type == 'flat':
        discount = coupon.discount
    else:
        discount = (cart.total_price * coupon.discount) / 100
        if coupon.max_discount:
            discount = min(discount, coupon.max_discount)

    discount = min(discount, cart.total_price)

    cart.coupon = coupon
    cart.discount_amount = discount
    cart.save()

    return Response({
        "message": "Coupon applied successfully",
        "coupon": coupon.code,
        "discount": discount,
        "final_total": cart.final_total
    }, status=status.HTTP_200_OK)