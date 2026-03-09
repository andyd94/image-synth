from .color_extractor import extract_colors
from .feature_extractor import extract_features
from .mapping import map_to_synth_params


def analyze_image(image_path: str) -> dict:
    """Full analysis pipeline: image path -> synth parameters JSON."""
    color_data = extract_colors(image_path, n_colors=5)
    feature_data = extract_features(image_path)
    synth_params = map_to_synth_params(color_data, feature_data)
    return synth_params
