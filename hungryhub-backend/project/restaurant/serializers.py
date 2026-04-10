from .models import Restaurant, Category, MenuItem, PartnerRequest
from rest_framework import serializers


class PartnerRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = PartnerRequest
        fields = [
            "id",
            "owner_name",
            "email",
            "mobile",
            "restaurant_name",
            "city",
            "status",
            "created_at",
        ]
        read_only_fields = ["id", "status", "created_at"]

    def validate_email(self, value):
        if PartnerRequest.objects.filter(email=value, status="pending").exists():
            raise serializers.ValidationError(
                "A pending partner request already exists for this email."
            )
        return value

    def validate(self, data):
        if not data.get("mobile"):
            raise serializers.ValidationError("Mobile number is required")
        return data


class RestaurantSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Restaurant
        fields = "__all__"
        read_only_fields = ["user", "created_at", "last_login", "updated_at"]

    def get_image_url(self, obj):
        request = self.context.get("request")
        if obj.image:
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None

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


class CategorySerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = "__all__"
        read_only_fields = ["updated_at", "created_at"]
        validators = []

    def get_image_url(self, obj):
        request = self.context.get("request")
        if obj.image:
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None

    def validate(self, data):
        request = self.context.get("request")
        user = request.user

        instance = getattr(self, "instance", None)

        name = data.get("name") or getattr(instance, "name", None)
        restaurant = data.get("restaurant") or getattr(instance, "restaurant", None)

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
    restaurant_name = serializers.CharField(source="restaurant.name", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    menu_image_url = serializers.SerializerMethodField()
    category_image_url = serializers.SerializerMethodField()

    class Meta:
        model = MenuItem
        fields = "__all__"
        read_only_fields = ["created_at", "updated_at"]
        validators = []

    def get_menu_image_url(self, obj):
        request = self.context.get("request")
        if obj.menu_image:
            if request:
                return request.build_absolute_uri(obj.menu_image.url)
            return obj.menu_image.url
        return None

    def get_category_image_url(self, obj):
        request = self.context.get("request")
        if obj.category and obj.category.image:
            if request:
                return request.build_absolute_uri(obj.category.image.url)
            return obj.category.image.url
        return None

    def validate(self, data):
        request = self.context.get("request")
        user = getattr(request, "user", None)

        instance = getattr(self, "instance", None)

        name = data.get("name") or getattr(instance, "name", None)
        category = data.get("category") or getattr(instance, "category", None)
        restaurant = data.get("restaurant") or getattr(instance, "restaurant", None)

        if not restaurant:
            raise serializers.ValidationError("Restaurant is required.")

        if not category:
            raise serializers.ValidationError("Category is required.")

        if user and user.is_authenticated:
            if restaurant.user != user:
                raise serializers.ValidationError(
                    "Invalid restaurant: you do not own this restaurant."
                )

        if category.restaurant != restaurant:
            raise serializers.ValidationError(
                "This category does not belong to the restaurant."
            )

        qs = MenuItem.objects.filter(
            name=name,
            category=category,
            restaurant=restaurant,
            is_available=True,
        )

        if instance:
            qs = qs.exclude(pk=instance.pk)

        if qs.exists():
            raise serializers.ValidationError(
                "This MenuItem already exists for this Category."
            )

        return data