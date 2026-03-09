from rest_framework import serializers
from .models import ImageAnalysis


class ImageUploadSerializer(serializers.Serializer):
    image = serializers.ImageField()

    def validate_image(self, value):
        max_size = 10 * 1024 * 1024
        allowed_types = ['image/jpeg', 'image/png', 'image/webp']
        if value.size > max_size:
            raise serializers.ValidationError("Image must be under 10MB.")
        if value.content_type not in allowed_types:
            raise serializers.ValidationError(
                f"Unsupported format. Allowed: JPEG, PNG, WebP."
            )
        return value


class SynthParametersSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImageAnalysis
        fields = ['id', 'original_filename', 'synth_parameters', 'created_at']
        read_only_fields = fields
