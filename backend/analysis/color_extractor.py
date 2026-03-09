import colorsys

import numpy as np
from PIL import Image
from sklearn.cluster import KMeans


def extract_colors(image_path: str, n_colors: int = 5) -> dict:
    """Extract dominant colors, average brightness, and saturation from an image."""
    img = Image.open(image_path).convert('RGB')
    img = img.resize((150, 150))
    pixels = np.array(img).reshape(-1, 3)

    kmeans = KMeans(n_clusters=n_colors, n_init=10, random_state=42)
    kmeans.fit(pixels)

    labels, counts = np.unique(kmeans.labels_, return_counts=True)
    percentages = counts / counts.sum()
    sorted_indices = np.argsort(-percentages)

    dominant_colors = []
    for idx in sorted_indices:
        rgb = kmeans.cluster_centers_[idx].astype(int).tolist()
        r, g, b = [v / 255.0 for v in rgb]
        h, l, s = colorsys.rgb_to_hls(r, g, b)
        dominant_colors.append({
            "rgb": rgb,
            "hsl": [round(h, 4), round(s, 4), round(l, 4)],
            "percentage": round(float(percentages[idx]), 4),
        })

    # Brightness and saturation via vectorized HSV conversion
    pixels_norm = pixels.astype(float) / 255.0
    max_c = pixels_norm.max(axis=1)
    min_c = pixels_norm.min(axis=1)
    avg_brightness = float(np.mean(max_c))
    delta = max_c - min_c
    saturation = np.where(max_c > 0, delta / max_c, 0)
    avg_saturation = float(np.mean(saturation))

    return {
        "dominant_colors": dominant_colors,
        "average_brightness": round(avg_brightness, 4),
        "average_saturation": round(avg_saturation, 4),
    }
