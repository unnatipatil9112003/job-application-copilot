from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


def _split_name(full_name: str) -> tuple[str, str]:
    cleaned = " ".join(full_name.strip().split())
    parts = cleaned.split(" ", 1)
    first_name = parts[0] if parts else ""
    last_name = parts[1] if len(parts) > 1 else ""
    return first_name, last_name


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializes user profile fields without exposing sensitive attributes."""

    name = serializers.SerializerMethodField()
    created_at = serializers.DateTimeField(source="date_joined", read_only=True)

    class Meta:
        model = User
        fields = ("id", "email", "name", "created_at")
        read_only_fields = ("id", "created_at")

    def get_name(self, obj: User) -> str:
        full_name = obj.get_full_name().strip()
        return full_name or obj.username


class UserProfileUpdateSerializer(serializers.Serializer):
    """Validates profile updates on GET/PATCH /api/auth/me/."""

    name = serializers.CharField(max_length=150, required=False)
    email = serializers.EmailField(required=False)

    def validate_email(self, value: str) -> str:
        normalized = value.strip().lower()
        user = self.instance
        if User.objects.filter(email__iexact=normalized).exclude(pk=user.pk).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return normalized

    def update(self, instance: User, validated_data: dict) -> User:
        if "name" in validated_data:
            first_name, last_name = _split_name(validated_data["name"])
            instance.first_name = first_name
            instance.last_name = last_name
        if "email" in validated_data:
            instance.email = validated_data["email"]
            instance.username = validated_data["email"]
        instance.save()
        return instance


class RegisterSerializer(serializers.Serializer):
    """Validates registration input and creates a user with a hashed password."""

    email = serializers.EmailField()
    name = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value: str) -> str:
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists() or User.objects.filter(
            username__iexact=normalized
        ).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return normalized

    def validate_name(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Name cannot be blank.")
        return cleaned

    def validate_password(self, value: str) -> str:
        validate_password(value)
        return value

    def create(self, validated_data: dict) -> User:
        first_name, last_name = _split_name(validated_data["name"])
        return User.objects.create_user(
            username=validated_data["email"],
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=first_name,
            last_name=last_name,
        )


class LoginSerializer(serializers.Serializer):
    """Authenticates a user by email (or username) and password and issues JWT tokens."""

    email = serializers.EmailField(required=False)
    username = serializers.CharField(required=False)
    password = serializers.CharField(write_only=True)

    def validate(self, attrs: dict) -> dict:
        email = (attrs.get("email") or "").strip().lower()
        username = (attrs.get("username") or "").strip()
        password = attrs.get("password") or ""

        if not email and not username:
            raise serializers.ValidationError({"detail": "Email is required."})

        lookup_username = username
        if email:
            matched_user = User.objects.filter(email__iexact=email).first()
            if matched_user is None:
                raise serializers.ValidationError({"detail": "Invalid email or password."})
            lookup_username = matched_user.username

        user = authenticate(username=lookup_username, password=password)
        if user is None or not user.is_active:
            raise serializers.ValidationError({"detail": "Invalid email or password."})

        refresh = RefreshToken.for_user(user)
        return {
            "user": UserProfileSerializer(user).data,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }
