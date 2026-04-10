from django.shortcuts import render,get_object_or_404
from .models import Restaurant,Category,MenuItem,PartnerRequest
from users.models import User
from rest_framework import status
from rest_framework.decorators import api_view,permission_classes
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated,AllowAny,IsAdminUser
from .serializers import RestaurantSerializer,CategorySerializer,MenuItemSerializer,PartnerRequestSerializer
from django.utils import timezone
from django.db import transaction
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes

# Create your views here.@api_view(["GET"])
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def pending_partner_requests(request):
    partner_requests = PartnerRequest.objects.filter(
        status="pending"
    ).order_by("-created_at")

    serializer = PartnerRequestSerializer(partner_requests, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def approve_partner_request(request, id):
    try:
        partner_request = PartnerRequest.objects.get(id=id, status="pending")
    except PartnerRequest.DoesNotExist:
        return Response(
            {"error": "Partner request not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    if User.objects.filter(email=partner_request.email).exists():
        return Response(
            {"error": "User with this email already exists"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(phone=partner_request.mobile).exists():
        return Response(
            {"error": "User with this mobile number already exists"},
            status=status.HTTP_400_BAD_REQUEST
        )

    description = request.data.get("description", "").strip()
    address = request.data.get("address", "").strip()
    pincode = request.data.get("pincode", "").strip()
    is_veg_only = request.data.get("is_veg_only", False)

    if not description or not address or not pincode:
        return Response(
            {"error": "description, address and pincode are required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    base_name = partner_request.owner_name.strip()
    final_name = base_name

    if User.objects.filter(name=final_name).exists():
        final_name = f"{base_name}_{partner_request.id}"

    try:
        with transaction.atomic():
            user = User.objects.create(
                name=final_name,
                email=partner_request.email,
                phone=partner_request.mobile,
                role='restaurant_owner',
            )
            user.set_unusable_password()
            user.save()

            restaurant = Restaurant.objects.create(
                user=user,
                name=partner_request.restaurant_name,
                city=partner_request.city,
                email=partner_request.email,
                description=description,
                address=address,
                pincode=pincode,
                status="approved",
                is_veg_only=is_veg_only,
                is_active=True,
                approved_at=timezone.now(),
            )

            partner_request.status = "approved"
            partner_request.approved_at = timezone.now()
            partner_request.save()

            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            setup_link = f"http://localhost:5173/set-password/{uid}/{token}"

        return Response(
            {
                "message": "Partner request approved successfully",
                "user_id": user.id,
                "restaurant_id": restaurant.id,
                "setup_password_link": setup_link,
            },
            status=status.HTTP_200_OK,
        )

    except Exception as e:
        return Response(
            {"error": str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def reject_partner_request(request, id):
    try:
        partner_request = PartnerRequest.objects.get(id=id, status="pending")
    except PartnerRequest.DoesNotExist:
        return Response(
            {"error": "Partner request not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    partner_request.status = "rejected"
    partner_request.save()

    return Response(
        {"message": "Partner request rejected successfully"},
        status=status.HTTP_200_OK
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def partner_request_create(request):
    serializer = PartnerRequestSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(
            {
                "message": "Partner request submitted successfully",
                "data": serializer.data
            },
            status=status.HTTP_201_CREATED
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(["GET"])
@permission_classes([IsAdminUser])
def partner_request_list(request):
    requests = PartnerRequest.objects.all().order_by("-created_at")
    serializer = PartnerRequestSerializer(requests, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def approve_restaurant(request, id):
    try:
        restaurant = Restaurant.objects.get(id=id, is_deleted=False)
    except Restaurant.DoesNotExist:
        return Response(
            {"error": "Restaurant not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    restaurant.is_active = True
    restaurant.approved_at = timezone.now()
    restaurant.save()

    return Response(
        {"message": "Restaurant approved successfully"},
        status=status.HTTP_200_OK
    )

#admin Restaurant List

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_restaurant_list(request):
    if not request.user.is_superuser:
        return Response(
            {"error": "Unauthorized"},
            status=status.HTTP_403_FORBIDDEN
        )

    restaurants = Restaurant.objects.filter(is_deleted=False).order_by('-created_at')
    serializer = RestaurantSerializer(restaurants, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(["PATCH"])
@permission_classes([IsAuthenticated, IsAdminUser])
def toggle_restaurant_status(request, id):
    restaurant = get_object_or_404(Restaurant, id=id, is_deleted=False)
    restaurant.is_active = not restaurant.is_active
    restaurant.save()

    return Response(
        {
            "message": "Restaurant status updated successfully",
            "is_active": restaurant.is_active
        },
        status=status.HTTP_200_OK
    )

#restaurant 

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def owner_restaurant_list(request):
    restaurant = Restaurant.objects.filter(
        user=request.user,
        is_deleted=False,
        is_active=True
    )

    serializer = RestaurantSerializer(restaurant, many=True,context={'request':request})
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def add_restaurant(request):
    serializer = RestaurantSerializer(
        data=request.data,
        context={"request": request}
    )
    if serializer.is_valid():
        serializer.save(user=request.user, is_active=True)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
@permission_classes([AllowAny])
def partner_restaurant_request(request):
    serializer = RestaurantSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save(
            user=None,
            is_active=False,
            is_deleted=False
        )
        return Response(
            {
                "message": "Request submitted successfully. Waiting for admin approval.",
                "data": serializer.data
            },
            status=status.HTTP_201_CREATED
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def restaurant_details(request, id):
    details = get_object_or_404(Restaurant, pk=id, user=request.user)
    serializer = RestaurantSerializer(details)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["PUT", "PATCH"])
@permission_classes([IsAuthenticated])
def update_restaurant(request, id):
    detail = get_object_or_404(Restaurant, pk=id, user=request.user)
    update_restaurant = RestaurantSerializer(
        detail,
        data=request.data,
        partial=True,
        context={"request": request}
    )
    if update_restaurant.is_valid():
        update_restaurant.save()
        return Response(update_restaurant.data, status=status.HTTP_200_OK)
    return Response(update_restaurant.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_restaurant(request, id):
    restaurant = get_object_or_404(Restaurant, pk=id, user=request.user)

    if restaurant.is_deleted:
        return Response(
            {"message": "Restaurant already Deleted"},
            status=status.HTTP_400_BAD_REQUEST
        )

    restaurant.is_deleted = True
    restaurant.save()

    return Response(
        {"message": "Restaurant Deleted Successfully!"},
        status=status.HTTP_200_OK
    )
  
@api_view(["GET"])
@permission_classes([AllowAny])  # or IsAuthenticated if login mandatory
def customer_restaurant_list(request):
    restaurants = Restaurant.objects.filter(
        is_deleted=False,
        is_active=True
    )

    serializer = RestaurantSerializer(restaurants, many=True,context={'request':request})
    return Response(serializer.data, status=status.HTTP_200_OK)  

@api_view(["GET"])
@permission_classes([AllowAny])
def customer_restaurant_details(request, id):
    restaurant = get_object_or_404(
        Restaurant,
        pk=id,
        is_deleted=False,
        is_active=True
    )

    serializer = RestaurantSerializer(restaurant,context={'request':request})
    return Response(serializer.data, status=status.HTTP_200_OK)  
     
# category--------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def category_list(request):
    category = Category.objects.filter(
        restaurant__user=request.user,
        is_deleted=False
    ).order_by('-created_at')

    serializer = CategorySerializer(category, many=True,context={'request':request})
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def category_details(request,id):
    category=get_object_or_404(Category,pk=id,restaurant__user=request.user)
    serializer=CategorySerializer(category)
    return Response(serializer.data,status=status.HTTP_200_OK)
    
       
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def category_add(request):
    serializer=CategorySerializer(data=request.data,context={'request':request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data,status=status.HTTP_201_CREATED)
    else:
        return Response(serializer.errors,status.HTTP_400_BAD_REQUEST)
    
@api_view(['put','patch'])
@permission_classes([IsAuthenticated])
def category_update(request,id):
    category=get_object_or_404(Category,pk=id,restaurant__user=request.user,is_deleted=False)
    serializer=CategorySerializer(category,data=request.data,partial=True,context={'request':request})
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data,status=status.HTTP_200_OK)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def category_delete(request,id):
    category=get_object_or_404(Category,pk=id,restaurant__user=request.user)
    if category.is_deleted:
        return Response(
            {"message": "Category already Deleted"},
            status=status.HTTP_400_BAD_REQUEST
        )
    category.updated_at=timezone.now()
    category.is_deleted=True
    category.save()
    return Response({"message":"Category Deleted Successfully"})

# menu item...
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def menu_item_add(request):
    serializer=MenuItemSerializer(data=request.data,context={'request':request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data,status=status.HTTP_201_CREATED)
    else:
        return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)
    
    
@api_view(['PUT','PATCH'])
@permission_classes([IsAuthenticated])
def menu_item_update(request,id):
     menuitem=get_object_or_404(MenuItem,pk=id,restaurant__user=request.user)
     serializer=MenuItemSerializer(menuitem,data=request.data,partial=True,context={'request':request}) 
     serializer.is_valid(raise_exception=True)
     serializer.save()
     return Response(serializer.data,status=status.HTTP_200_OK)
 
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def menu_list(request):
    menuitem=MenuItem.objects.filter(restaurant__user=request.user)
    # if not menuitem.exists():
    #     return Response({"message":"MenuItem Not Found"},status=status.HTTP_400_BAD_REQUEST)
    serializer=MenuItemSerializer(menuitem,many=True,context={'request':request})
    return Response(serializer.data,status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def menu_details(request,id):
    menuitem=get_object_or_404(MenuItem,pk=id,restaurant__user=request.user,is_available=True)
    serializer=MenuItemSerializer(menuitem,context={'request':request})
    return Response(serializer.data,status=status.HTTP_200_OK)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def menu_item_delete(request,id):
    menuitem=get_object_or_404(MenuItem,pk=id,restaurant__user=request.user,is_available=True)
    if not menuitem.is_available:
        return Response(
            {"message": "MenuItem already Deleted"},
            status=status.HTTP_400_BAD_REQUEST
        )
    menuitem.updated_at=timezone.now()
    menuitem.is_available=False
    menuitem.save()
    return Response({"message":"MenuItem Deleted Successfully"})

@api_view(["GET"])
@permission_classes([AllowAny])
def customer_menu_list(request):
    restaurant_id = request.query_params.get("restaurant_id")

    if not restaurant_id:
        return Response(
            {"error": "restaurant_id is required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    menu_items = MenuItem.objects.filter(
        restaurant_id=restaurant_id,
        restaurant__is_active=True,
        restaurant__is_deleted=False,
        is_available=True
    )

    serializer = MenuItemSerializer(menu_items, many=True,context={'request':request})
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(["GET"])
@permission_classes([AllowAny])
def customer_menu_item_details(request, id):
    menu_item = get_object_or_404(
        MenuItem,
        pk=id,
        is_available=True,
        restaurant__is_active=True,
        restaurant__is_deleted=False
    )

    serializer = MenuItemSerializer(menu_item,context={'request':request})
    return Response(serializer.data, status=status.HTTP_200_OK)

    