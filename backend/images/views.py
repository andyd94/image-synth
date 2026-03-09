from rest_framework import status
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response

from .models import ImageAnalysis
from .serializers import ImageUploadSerializer, SynthParametersSerializer
from analysis.pipeline import analyze_image


@api_view(['POST'])
@parser_classes([MultiPartParser])
def upload_and_analyze(request):
    serializer = ImageUploadSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    image_file = serializer.validated_data['image']

    analysis = ImageAnalysis.objects.create(
        image=image_file,
        original_filename=image_file.name,
    )

    synth_params = analyze_image(analysis.image.path)
    analysis.synth_parameters = synth_params
    analysis.save(update_fields=['synth_parameters'])

    result_serializer = SynthParametersSerializer(analysis)
    return Response(result_serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
def get_analysis(request, analysis_id):
    try:
        analysis = ImageAnalysis.objects.get(id=analysis_id)
    except ImageAnalysis.DoesNotExist:
        return Response(
            {"error": "Analysis not found"},
            status=status.HTTP_404_NOT_FOUND,
        )
    serializer = SynthParametersSerializer(analysis)
    return Response(serializer.data)
