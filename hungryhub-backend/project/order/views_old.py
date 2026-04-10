from django.shortcuts import render,get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view,permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Order,OrderItem,OrderHistory
from cart.models import Cart
from .serializers import OrderSerializer
from django.db import transaction

# Create your views here.
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout(request):
  user = request.user
  with transaction.atomic():
    # 1️ Get cart
    cart = Cart.objects.filter(user=user).first()

    if not cart:
        return Response(
            {"error": "Cart not found"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not cart.items.exists():
        return Response(
            {"error": "Cart is empty"},
            status=status.HTTP_400_BAD_REQUEST
        )

    # 2️ Get request data
    address = request.data.get('address')
    payment_method = request.data.get('payment_method')

    if not address:
        return Response(
            {"error": "Address is required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if payment_method not in ['cod', 'online']:
        return Response(
            {"error": "Invalid payment method"},
            status=status.HTTP_400_BAD_REQUEST
        )

    # 3️ Create Order
    order = Order.objects.create(
        user=user,
        restaurant=cart.restaurant,
        coupon=cart.coupon,
        total_price=cart.total_price,
        discount_amount=cart.discount_amount,
        delivery_fee=cart.delivery_fee,
        final_amount=cart.final_total,
        payment_method=payment_method,
        address=address
    )

    # 4️ Create OrderItems
    for item in cart.items.all():
        OrderItem.objects.create(
            order=order,
            menu_item=item.menu_item,
            quantity=item.quantity,
            price=item.price
            # total_price auto in model 
        )

    # 5️ Create Order History
    OrderHistory.objects.create(
        order=order,
        status='placed'
    )

    # 6️ Clear Cart
    cart.items.all().delete()
    cart.total_price = 0
    cart.discount_amount = 0
    cart.delivery_fee = 0
    cart.coupon = None
    cart.save()

    # 7️ Refresh + Return response
    order.refresh_from_db()

    return Response(
        OrderSerializer(order).data,
        status=status.HTTP_201_CREATED
    )

@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def order_update(request, id):
    order = get_object_or_404(Order, id=id, user=request.user)

    data = request.data

    # allowed fields only
    status_value = data.get('status')
    payment_status = data.get('payment_status')
    address = data.get('address')
    if status_value:
        order.status = status_value

        #  track history
        OrderHistory.objects.create(
            order=order,
            status=status_value
        )

    if payment_status:
        order.payment_status = payment_status

    if address:
        order.address = address

    order.save()

    return Response({
        "message": "Order updated",
        "data": OrderSerializer(order).data
    }, status=status.HTTP_200_OK)
    
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def order_delete(request, id):
    order = get_object_or_404(Order, id=id, user=request.user)
    order.status = 'cancelled'
    order.save()
    #order.delete()

    return Response({
        "message": "Order deleted successfully"
    }, status=status.HTTP_200_OK)
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_list(request):
    orders = Order.objects.filter(user=request.user) \
        .select_related('restaurant') \
        .prefetch_related('items') \
        .order_by('-created_at')

    if not orders.exists():
        return Response(
            {'message': 'No Orders Found'},
            status=status.HTTP_200_OK
        )

    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)
    

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_details(request, id):
    order = get_object_or_404(
        Order.objects.select_related('restaurant').prefetch_related('items'),
        id=id,
        user=request.user
    )

    serializer = OrderSerializer(order)
    return Response(serializer.data, status=status.HTTP_200_OK)


import razorpay
from django.conf import settings

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def payment_create(request):
    user = request.user
    order_id = request.data.get('order_id')

    order = get_object_or_404(Order, id=order_id, user=user)

    if order.payment_method != 'online':
        return Response(
            {"error": "Invalid payment method"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if order.payment_status == 'success':
        return Response(
            {"error": "Payment already completed"},
            status=status.HTTP_400_BAD_REQUEST
        )

    # 🔥 Razorpay client
    client = razorpay.Client(auth=(
        settings.RAZORPAY_KEY_ID,
        settings.RAZORPAY_KEY_SECRET
    ))

    # amount in paise
    amount = int(order.final_amount * 100)

    # create razorpay order
    payment = client.order.create({
        "amount": amount,
        "currency": "INR",
        "payment_capture": 1
    })

    # save razorpay order id
    order.razorpay_order_id = payment['id']
    order.save(update_fields=['razorpay_order_id'])

    return Response({
        "razorpay_order_id": payment['id'],
        "amount": amount,
        "currency": "INR",
        "key": settings.RAZORPAY_KEY_ID
    }, status=status.HTTP_200_OK)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def payment_verify(request):
    user = request.user

    order_id = request.data.get('order_id')
    razorpay_order_id = request.data.get('razorpay_order_id')
    razorpay_payment_id = request.data.get('razorpay_payment_id')
    razorpay_signature = request.data.get('razorpay_signature')

    order = get_object_or_404(Order, id=order_id, user=user)

    client = razorpay.Client(auth=(
        settings.RAZORPAY_KEY_ID,
        settings.RAZORPAY_KEY_SECRET
    ))

    try:
        client.utility.verify_payment_signature({
            'razorpay_order_id': razorpay_order_id,
            'razorpay_payment_id': razorpay_payment_id,
            'razorpay_signature': razorpay_signature
        })

        # ✅ success
        order.payment_status = 'success'
        order.status = 'confirmed'
        order.razorpay_payment_id = razorpay_payment_id
        order.save()

        OrderHistory.objects.create(
            order=order,
            status='confirmed'
        )

        return Response({
            "message": "Payment successful",
            "order": OrderSerializer(order).data
        })

    except:
        return Response(
            {"error": "Payment verification failed"},
            status=status.HTTP_400_BAD_REQUEST
        )
        
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def payment_failure(request):
    user = request.user
    order_id = request.data.get('order_id')

    order = get_object_or_404(Order, id=order_id, user=user)

    order.payment_status = 'failure'
    order.save(update_fields=['payment_status'])

    return Response({
        "message": "Payment marked as failed"
    }, status=status.HTTP_200_OK)
    
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mock_payment_failure(request):
    order_id = request.data.get('order_id')

    order = get_object_or_404(Order, id=order_id, user=request.user)

    order.payment_status = 'failure'
    order.save()

    return Response({
        "message": "Payment failed (mock)"
    })
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mock_payment_success(request):
    order_id = request.data.get('order_id')

    order = get_object_or_404(Order, id=order_id, user=request.user)

    order.payment_status = 'success'
    order.status = 'confirmed'
    order.save()

    OrderHistory.objects.create(
        order=order,
        status='confirmed'
    )

    return Response({
        "message": "Payment successful (mock)",
        "order": OrderSerializer(order).data
    })