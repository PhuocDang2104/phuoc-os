"""Run both models on exactly the same perspective rays from a Seoul panorama."""

import json
import math
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path
from time import perf_counter

import cv2
import numpy as np
import onnxruntime as ort

# Capture IDs are the demo's public labels, not user-supplied filenames.
CAPTURES = ("00000000", "00000030", "00000070", "00000110",
            "00000150", "00000180", "00000250", "00000310")
SCENES = (
    ("Entrance", -16, -6), ("Kitchen", -45, -10), ("Living room", 8, -8),
    ("Balcony", 19, -7), ("Hallway", -21, -7), ("Bathroom", 37, -14),
    ("Alcove", 56, -9), ("Bedroom", 5, -10),
)
WIDTH, HEIGHT = 640, 360
X, Y = np.meshgrid(np.arange(WIDTH, dtype=np.float32), np.arange(HEIGHT, dtype=np.float32))
focal = WIDTH / (2 * math.tan(math.radians(50)))
X = (X + 0.5 - WIDTH / 2) / focal
Y = (Y + 0.5 - HEIGHT / 2) / focal
MEAN = np.array([0.485, 0.456, 0.406], np.float32)
STD = np.array([0.229, 0.224, 0.225], np.float32)
cv2.setNumThreads(1)


@lru_cache(maxsize=len(CAPTURES))
def panorama(camera):
    img = cv2.imread(f"/panos/{CAPTURES[camera]}.jpg")
    if img is None:
        raise FileNotFoundError(CAPTURES[camera])
    return cv2.cvtColor(img, cv2.COLOR_BGR2RGB)


def project(camera, yaw, pitch):
    image = panorama(camera)
    height, width = image.shape[:2]
    tilt = math.radians(pitch)
    z = math.sin(tilt) * Y + math.cos(tilt)
    y = math.cos(tilt) * Y - math.sin(tilt)
    lon = np.arctan2(X, z) + math.radians(yaw)
    lat = np.arctan2(y, np.sqrt(X * X + z * z))
    return cv2.remap(
        image, (0.5 + lon / (2 * math.pi)) * width - 0.5,
        (0.5 + lat / math.pi) * height - 0.5, cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_WRAP,
    )


def session(path, threads):
    options = ort.SessionOptions()
    options.intra_op_num_threads = threads
    options.inter_op_num_threads = 1
    options.add_session_config_entry("session.intra_op.allow_spinning", "0")
    return ort.InferenceSession(str(path), options, providers=["CPUExecutionProvider"])


# Palette for wall, floor, ceiling and common ADE20K indoor categories.
COLORS = {
    0: "988ac6", 3: "67b7ab", 5: "ced9f2", 7: "ea839b", 8: "77c7ef",
    10: "cf955a", 14: "b1689b", 15: "eeb35d", 17: "99c875", 18: "c2a6ec",
    19: "5a86de", 22: "e5cc73", 23: "ef8469", 24: "ac6f50", 27: "81b8ba",
    28: "e49bcc", 39: "edacc9", 47: "87c4ee", 50: "e78961", 64: "ecbc72",
    65: "5783d9", 89: "507b9e",
}
PALETTE = np.array(
    [list(bytes.fromhex(COLORS.get(i, f"{(0x7572ad + i * 0x7936af) % 2**24:06x}")))
     for i in range(150)], dtype=np.uint8,
)


class Perception:
    def __init__(self, models=Path("/models")):
        self.depth_model = session(models / "depth.onnx", 2)
        self.seg_model = session(models / "model.onnx", 2)
        self.names = json.loads((models / "config.json").read_text())["id2label"]
        self.pool = ThreadPoolExecutor(max_workers=1)

    def depth(self, rgb):
        image = cv2.resize(rgb, (640, 192), interpolation=cv2.INTER_AREA)
        tensor = np.ascontiguousarray(image.transpose(2, 0, 1)[None], dtype=np.float32) / 255
        depth = self.depth_model.run(["depth"], {"image": tensor})[0][0, 0]
        return cv2.resize(depth, (WIDTH, HEIGHT), interpolation=cv2.INTER_LINEAR)

    def segment(self, rgb, detail):
        shape = (576, 320) if detail else (320, 192)
        image = cv2.resize(rgb, shape, interpolation=cv2.INTER_LINEAR)
        normalized = (image.astype(np.float32) / 255 - MEAN) / STD
        tensor = np.ascontiguousarray(normalized.transpose(2, 0, 1)[None])
        logits = self.seg_model.run(["logits"], {"pixel_values": tensor})[0][0]
        # Keep probabilities implicit. Only upsample the plausible classes.
        candidates = np.unique(logits.argmax(0))
        scores = cv2.resize(logits[candidates].transpose(1, 2, 0), (WIDTH, HEIGHT))
        if scores.ndim == 2:
            return np.full(scores.shape, candidates[0], dtype=np.uint8)
        return candidates[scores.argmax(2)].astype(np.uint8)

    def predict(self, camera, yaw, pitch, detail=False):
        start = perf_counter()
        rgb = project(camera, yaw, pitch)
        future = self.pool.submit(self.depth, rgb)
        mask = self.segment(rgb, detail)
        depth = future.result()
        elapsed = round((perf_counter() - start) * 1000)
        return rgb, depth, mask, elapsed

    def render(self, rgb, depth, mask):
        # Relative depth only. This model has no room-specific metric calibration.
        near, far = np.percentile(depth, [1, 99])
        # Suppress grid artifacts in the visual overlay, leaving the raw floats intact.
        smoothed = cv2.bilateralFilter(depth, 11, float(far - near) * 0.16, 4)
        scaled = np.clip((far - smoothed) / max(float(far - near), 1e-6), 0, 1)
        heat = cv2.applyColorMap((scaled * 255).astype(np.uint8), cv2.COLORMAP_INFERNO)
        heat = cv2.cvtColor(heat, cv2.COLOR_BGR2RGB)
        semantic = cv2.addWeighted(PALETTE[mask], 0.78, rgb, 0.22, 0)
        counts = np.bincount(mask.ravel())
        legend = [
            [self.names[str(i)].strip().split(",")[0], PALETTE[i].tobytes().hex(),
             round(float(counts[i]) * 100 / mask.size, 1)]
            for i in np.argsort(-counts)[:6] if counts[i] > mask.size * 0.009
        ]
        return np.vstack([rgb, heat, semantic]), legend


def encode(frame):
    ok, data = cv2.imencode(".jpg", cv2.cvtColor(frame, cv2.COLOR_RGB2BGR),
                            [cv2.IMWRITE_JPEG_QUALITY, 90])
    if not ok:
        raise RuntimeError("JPEG encoding failed")
    return data.tobytes()


if __name__ == "__main__":
    model = Perception()
    out = Path("/output")
    results = []
    for i, (name, yaw, pitch) in enumerate(SCENES):
        rgb, depth, mask, ms = model.predict(i, yaw, pitch, detail=True)
        stacked, legend = model.render(rgb, depth, mask)
        (out / f"{i}.jpg").write_bytes(encode(stacked))
        results.append(dict(name=name, yaw=yaw, pitch=pitch, legend=legend))
        if Path("/raw").is_dir():
            np.savez_compressed(f"/raw/{i}.npz", depth=depth, classes=mask)
        print(i, name, ms, np.percentile(depth, [1, 50, 99]).round(2), legend, flush=True)
    (out / "cameras.json").write_text(json.dumps(results, indent=2) + "\n")
