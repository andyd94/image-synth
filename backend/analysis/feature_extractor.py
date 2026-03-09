import cv2
import numpy as np


def extract_features(image_path: str) -> dict:
    """Extract structural features: edges, textures, contours, orientation."""
    img = cv2.imread(image_path)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    resized = cv2.resize(gray, (300, 300))

    # Edge density via Canny
    edges = cv2.Canny(resized, 50, 150)
    edge_density = float(np.sum(edges > 0)) / edges.size

    # Texture energy via Laplacian variance
    laplacian = cv2.Laplacian(resized, cv2.CV_64F)
    texture_energy = min(float(laplacian.var()) / 5000.0, 1.0)

    # Contour analysis
    _, thresh = cv2.threshold(resized, 127, 255, cv2.THRESH_BINARY)
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    circularities = []
    for c in contours:
        area = cv2.contourArea(c)
        perimeter = cv2.arcLength(c, True)
        if perimeter > 0 and area > 50:
            circularity = 4 * np.pi * area / (perimeter ** 2)
            circularities.append(min(circularity, 1.0))

    avg_circularity = float(np.mean(circularities)) if circularities else 0.5

    # Color variance
    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB).astype(float) / 255.0
    color_variance = min(float(np.std(img_rgb)), 1.0)

    # Dominant orientation via Sobel gradients
    sobelx = cv2.Sobel(resized, cv2.CV_64F, 1, 0, ksize=5)
    sobely = cv2.Sobel(resized, cv2.CV_64F, 0, 1, ksize=5)
    angles = np.degrees(np.arctan2(sobely, sobelx)) % 180
    magnitudes = np.sqrt(sobelx**2 + sobely**2)
    dominant_orientation = float(np.average(angles, weights=magnitudes + 1e-10))

    return {
        "edge_density": round(edge_density, 4),
        "texture_energy": round(texture_energy, 4),
        "contour_count": len(contours),
        "average_circularity": round(avg_circularity, 4),
        "color_variance": round(color_variance, 4),
        "dominant_orientation": round(dominant_orientation, 2),
    }
