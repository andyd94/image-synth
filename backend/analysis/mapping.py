import numpy as np

# C major pentatonic across octaves for pleasant mapping
NOTE_FREQUENCIES = [
    130.81, 146.83, 164.81, 196.00, 220.00,   # C3-A3
    261.63, 293.66, 329.63, 392.00, 440.00,   # C4-A4
    523.25, 587.33, 659.25, 783.99, 880.00,   # C5-A5
    1046.50,                                    # C6
]


def map_to_synth_params(color_data: dict, feature_data: dict) -> dict:
    """Map image analysis data to synthesizer parameters."""
    colors = color_data["dominant_colors"]
    brightness = color_data["average_brightness"]
    saturation = color_data["average_saturation"]

    edge_density = feature_data["edge_density"]
    texture_energy = feature_data["texture_energy"]
    contour_count = feature_data["contour_count"]
    circularity = feature_data["average_circularity"]
    color_variance = feature_data["color_variance"]
    orientation = feature_data["dominant_orientation"]

    # Oscillators: one per dominant color (max 4)
    oscillators = []
    for color in colors[:4]:
        hue = color["hsl"][0]
        freq_index = int(hue * (len(NOTE_FREQUENCIES) - 1))
        frequency = NOTE_FREQUENCIES[freq_index]
        oscillators.append({
            "frequency": frequency,
            "detune": color_variance * 50,
            "color_source": color["rgb"],
        })

    # Waveform from edge density
    if edge_density < 0.05:
        waveform = "sine"
    elif edge_density < 0.12:
        waveform = "triangle"
    elif edge_density < 0.20:
        waveform = "sawtooth"
    else:
        waveform = "square"

    # Envelope (ADSR)
    attack = _lerp(0.01, 2.0, circularity)
    decay = _lerp(0.1, 1.5, 1.0 - edge_density)
    sustain = _lerp(0.2, 0.9, brightness)
    release = _lerp(0.1, 4.0, circularity)

    # Filter
    filter_cutoff = _lerp(200, 8000, saturation)
    filter_resonance = _lerp(0.5, 15.0, texture_energy)

    # Effects
    reverb_wet = _lerp(0.0, 0.8, 1.0 - edge_density)
    delay_time = "8n" if contour_count > 20 else "4n"
    delay_feedback = _lerp(0.1, 0.6, color_variance)
    delay_wet = _lerp(0.0, 0.5, color_variance)

    # Master
    volume = _lerp(-24, 0, brightness)
    pan = _lerp(-1.0, 1.0, orientation / 180.0)

    # Arpeggiator
    arp_enabled = contour_count > 15
    arp_rate = "16n" if contour_count > 40 else "8n"

    return {
        "oscillators": oscillators,
        "waveform": waveform,
        "envelope": {
            "attack": round(attack, 3),
            "decay": round(decay, 3),
            "sustain": round(sustain, 3),
            "release": round(release, 3),
        },
        "filter": {
            "type": "lowpass",
            "frequency": round(filter_cutoff, 1),
            "resonance": round(filter_resonance, 2),
        },
        "effects": {
            "reverb": {"wet": round(reverb_wet, 3), "decay": 2.5},
            "delay": {
                "time": delay_time,
                "feedback": round(delay_feedback, 3),
                "wet": round(delay_wet, 3),
            },
        },
        "master": {
            "volume": round(volume, 1),
            "pan": round(pan, 2),
        },
        "arpeggiator": {
            "enabled": arp_enabled,
            "rate": arp_rate,
            "pattern": "up",
        },
        "metadata": {
            "color_analysis": color_data,
            "feature_analysis": feature_data,
        },
    }


def _lerp(min_val: float, max_val: float, t: float) -> float:
    t = max(0.0, min(1.0, t))
    return min_val + (max_val - min_val) * t
