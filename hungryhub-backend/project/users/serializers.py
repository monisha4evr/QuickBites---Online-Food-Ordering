from rest_framework import serializers
from .models import User, Address


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', "name", "email", "phone", "password", 'role', "is_active", "is_superuser", "created_at", "updated_at"]
        extra_kwargs = {
            "password": {"write_only": True},
            "role": {"read_only": True}
        }

    def create(self, validated_data):
        password = validated_data.pop('password')

        user = User(**validated_data)
        user.role = "customer"
        user.set_password(password)
        user.save()

        return user


class CustomerProfileSerializer(serializers.ModelSerializer):
    current_password = serializers.CharField(write_only=True, required=False, allow_blank=True)
    new_password = serializers.CharField(write_only=True, required=False, allow_blank=True)
    confirm_password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            "id",
            "name",
            "email",
            "phone",
            "role",
            "current_password",
            "new_password",
            "confirm_password",
        ]
        read_only_fields = ["id", "role"]

    def validate_email(self, value):
        qs = User.objects.filter(email=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)

        if qs.exists():
            raise serializers.ValidationError("This email is already in use")
        return value

    def validate_phone(self, value):
        if not value:
            raise serializers.ValidationError("Phone number is required")

        if not value.isdigit():
            raise serializers.ValidationError("Phone number must contain only digits")

        if len(value) != 10:
            raise serializers.ValidationError("Phone number must be 10 digits")

        qs = User.objects.filter(phone=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)

        if qs.exists():
            raise serializers.ValidationError("This phone number is already in use")
        return value

    def validate(self, attrs):
        current_password = attrs.get("current_password", "").strip()
        new_password = attrs.get("new_password", "").strip()
        confirm_password = attrs.get("confirm_password", "").strip()

        password_fields_filled = current_password or new_password or confirm_password

        if password_fields_filled:
            if not current_password:
                raise serializers.ValidationError({
                    "current_password": "Current password is required"
                })

            if not new_password:
                raise serializers.ValidationError({
                    "new_password": "New password is required"
                })

            if not confirm_password:
                raise serializers.ValidationError({
                    "confirm_password": "Confirm password is required"
                })

            user = self.instance
            if user and not user.check_password(current_password):
                raise serializers.ValidationError({
                    "current_password": "Current password is incorrect"
                })

            if len(new_password) < 6:
                raise serializers.ValidationError({
                    "new_password": "New password must be at least 6 characters"
                })

            if new_password != confirm_password:
                raise serializers.ValidationError({
                    "confirm_password": "Passwords do not match"
                })

        return attrs

    def update(self, instance, validated_data):
        current_password = validated_data.pop("current_password", "")
        new_password = validated_data.pop("new_password", "")
        validated_data.pop("confirm_password", "")

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if new_password:
            instance.set_password(new_password)

        instance.save()
        return instance


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = "__all__"
        read_only_fields = ["user"]

    def validate(self, data):
        request = self.context.get("request")
        user = request.user

        instance = getattr(self, "instance", None)

        house_no = data.get("house_no") or getattr(instance, "house_no", None)
        street = data.get("street") or getattr(instance, "street", None)
        city = data.get("city") or getattr(instance, "city", None)
        pincode = data.get("pincode") or getattr(instance, "pincode", None)

        exists = Address.objects.filter(
            user=user,
            house_no=house_no,
            street=street,
            city=city,
            pincode=pincode
        )

        if instance:
            exists = exists.exclude(pk=instance.pk)

        if exists.exists():
            raise serializers.ValidationError(
                "This address already exists for this user."
            )

        return data

    def create(self, validated_data):
        request = self.context.get("request")
        user = request.user
        is_default = validated_data.get("is_default", False)

        if not Address.objects.filter(user=user).exists():
            validated_data["is_default"] = True
        elif is_default:
            Address.objects.filter(user=user, is_default=True).update(is_default=False)

        return Address.objects.create(user=user, **validated_data)

    def update(self, instance, validated_data):
        request = self.context.get("request")
        user = request.user
        is_default = validated_data.get("is_default", instance.is_default)

        if is_default:
            Address.objects.filter(user=user, is_default=True).exclude(pk=instance.pk).update(is_default=False)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()
        return instance