from .models import Restaurant,Category,MenuItem,PartnerRequest
from rest_framework import serializers

        
class PartnerRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = PartnerRequest
        fields = ['id', 'owner_name', 'email', 'restaurant_name', 'city', 'status', 'created_at']
        read_only_fields = ['id', 'status', 'created_at']

    def validate_email(self, value):
        if PartnerRequest.objects.filter(email=value, status='pending').exists():
            raise serializers.ValidationError("A pending partner request already exists for this email.")
        return value


class RestaurantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields = "__all__"
        read_only_fields = ["user", "deleted_at", "created_at"]

    def validate(self, data):
        instance = getattr(self, "instance", None)

        name = data.get("name") or getattr(instance, "name", None)
        city = data.get("city") or getattr(instance, "city", None)

        exists = Restaurant.objects.filter(
            city=city,
            name=name,
            is_deleted=False
        )

        if instance:
            exists = exists.exclude(pk=instance.pk)

        if exists.exists():
            raise serializers.ValidationError(
                "This Restaurant already exists in this city."
            )

        return data
    
    #Category
    
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"
        read_only_fields = ['updated_at', 'created_at']
        validators = [] 

    def validate(self, data):
        request = self.context.get('request')
        user = request.user

        instance = getattr(self, 'instance', None)

        name = data.get('name') or getattr(instance, 'name', None)
        restaurant = data.get('restaurant') or getattr(instance, 'restaurant', None)

        if restaurant.user != user:
            raise serializers.ValidationError("Invalid restaurant")

        exists = Category.objects.filter(
            restaurant=restaurant,
            name=name,
            name__iexact=name,
            is_deleted=False
        )

        if instance:
            exists = exists.exclude(pk=instance.pk)

        if exists.exists():
            raise serializers.ValidationError(
                "This category already exists for this restaurant."
            )

        return data
    
class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = "__all__"
        read_only_fields = ['updated_at', 'created_at']
        validators = []

    def validate(self, data):
        request = self.context.get('request')
        user = request.user
        instance = getattr(self, 'instance', None)
        name = data.get('name')or getattr(instance, 'name', None)
        category = data.get('category')or getattr(instance, 'category', None)
        restaurant = data.get('restaurant')or getattr(instance, 'restaurant', None)

        if restaurant.user != user:
            raise serializers.ValidationError("Invalid restaurant: you do not own this restaurant.")

        if category and category.restaurant != restaurant:
            raise serializers.ValidationError("This category does not belong to the restaurant.")

        
        qs = MenuItem.objects.filter(
            name=name,
            category=category,
            restaurant=restaurant,
            is_available=True
        )

        
        if instance:
            qs = qs.exclude(pk=instance.pk)

        if qs.exists():
            raise serializers.ValidationError("This MenuItem already exists for this Category.")

        return data