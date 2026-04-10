from django.shortcuts import render,get_object_or_404
from .serializers import UserSerializer,AddressSerializer, CustomerProfileSerializer
from django.contrib.auth import authenticate
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.decorators import api_view,permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated,AllowAny
from .models import Address,User
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_decode
from django.utils.encoding import force_str

# Create your views here.
@api_view(["POST"])
@permission_classes([AllowAny])
def set_password(request, uidb64, token):
    password = request.data.get("password")
    confirm_password = request.data.get("confirm_password")

    if not password or not confirm_password:
        return Response(
            {"error": "password and confirm_password are required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if len(password) < 6:
        return Response(
            {"error": "Password must be at least 6 characters"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if password != confirm_password:
        return Response(
            {"error": "Passwords do not match"},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return Response(
            {"error": "Invalid user"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not default_token_generator.check_token(user, token):
        return Response(
            {"error": "Invalid or expired link"},
            status=status.HTTP_400_BAD_REQUEST
        )

    user.set_password(password)
    user.save()

    return Response(
        {"message": "Password set successfully"},
        status=status.HTTP_200_OK
    )



@api_view(['POST'])
def sign_up(request):
    user=UserSerializer(data=request.data)
    if user.is_valid():
        user.save()
        return Response(user.data,status=status.HTTP_201_CREATED)
    else:
        print(user.errors)
        return Response(user.errors,status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def sign_in(request):
    email = request.data.get('email')
    password = request.data.get('password')

    user = authenticate(username=email, password=password)

    if user is not None:
        token = RefreshToken.for_user(user)

        user_role = "admin" if user.is_superuser else user.role

        return Response(
            {
                "refresh": str(token),
                "access": str(token.access_token),
                "user": {
                    "id": user.id,
                    "name": user.name,
                    "email": user.email,
                    "role": user_role,
                }
            },
            status=status.HTTP_200_OK
        )
    else:
        return Response({"message": "Invalid Credential"}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_address(request):
    addresses = Address.objects.filter(user=request.user).order_by("-is_default", "-id")
    serializer = AddressSerializer(addresses, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


   

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_address(request):

    serializer = AddressSerializer(
        data=request.data,
        context={'request': request}
    )

    if serializer.is_valid():
        serializer.save()   # 👈 user pass panna vendam
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PUT','PATCH'])
@permission_classes([IsAuthenticated])
def update_address(request,id):
    address=get_object_or_404(Address,pk=id,user=request.user)
    update_address=AddressSerializer(address,data=request.data,partial=True,context={'request':request})
    if update_address.is_valid():
        update_address.save()
        return Response(update_address.data,status=status.HTTP_200_OK)
    else:
        return Response(update_address.errors,status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_address(request, pk):
    address = get_object_or_404(Address, pk=pk, user=request.user)

    address.delete()
    return Response(
        {"message": "Address Deleted Successfully"},
        status=status.HTTP_200_OK
    )
    
@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def set_default_address(request, id):
    address = get_object_or_404(
        Address,
        id=id,
        user=request.user
    )

    # remove old default
    Address.objects.filter(
        user=request.user,
        is_default=True
    ).update(is_default=False)

    # set new default
    address.is_default = True
    address.save(update_fields=["is_default"])

    serializer = AddressSerializer(address)

    return Response(
        {
            "message": "Default address updated successfully",
            "data": serializer.data
        },
        status=status.HTTP_200_OK
    )
    

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def default_address(request):
    address = Address.objects.filter(
        user=request.user,
        is_default=True
    ).first()

    if not address:
        return Response(
            {
                "message": "No default address found",
                "data": None
            },
            status=status.HTTP_200_OK
        )

    serializer = AddressSerializer(address)

    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def customer_profile(request):
    serializer = CustomerProfileSerializer(request.user)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["PUT", "PATCH"])
@permission_classes([IsAuthenticated])
def update_customer_profile(request):
    serializer = CustomerProfileSerializer(
        request.user,
        data=request.data,
        partial=True,
        context={"request": request}
    )

    if serializer.is_valid():
        serializer.save()
        return Response(
            {
                "message": "Profile updated successfully",
                "data": serializer.data
            },
            status=status.HTTP_200_OK
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)