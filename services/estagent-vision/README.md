# Seoul panorama inference

The portfolio and the Seoul tour share the same [viewer](../../frontend/public/portfolio/projects/estagent/vision/index.html). Each of the eight public camera positions has a saved first frame. Turning a camera requests one perspective crop, its relative depth, and its semantic overlay. The client keeps only the newest pending pose, then requests the higher resolution segmentation pass when the drag ends. No uploads, LLM calls, user accounts, or changes to the GLB are involved.

## Run alongside Estagent

Start the Estagent assistant first so its external Docker network exists. From this directory, point `SEOUL_PANOS` to the folder containing the eight original equirectangular JPEGs listed in `inference.py`.

```sh
export SEOUL_PANOS=/absolute/path/to/house/panos
docker compose up -d --build --wait
```

Connect the existing HTTPS proxy to `estagent-assistant-edge`. Route the vision path before the assistant. The browser viewer uses the public Estagent hostname when embedded in the portfolio.

```caddyfile
estagent.duckdns.org {
    reverse_proxy /vision/* seoul-vision:8080
    reverse_proxy estagent-assistant-api:5180
}
```

To embed the Vision tab in the matching Estagent release, generate an overlay and include the override in the original assistant compose invocation. The installer checks the source viewer revision before modifying the generated copy.

```sh
export SEOUL_OVERLAY=/absolute/path/to/overlay
python3 install-tour.py /absolute/path/to/estagent/web/demos "$SEOUL_OVERLAY"
docker compose --env-file "$ASSISTANT_ENV" -f "$ASSISTANT_COMPOSE" -f tour.override.yaml up -d --no-build --wait
```

## Reproduce a comparison

```sh
curl -fsS https://estagent.duckdns.org/vision/health
curl -fsS -D - 'https://estagent.duckdns.org/vision/frame/2?yaw=8&pitch=-8&detail=true' -o living.jpg
cmp living.jpg ../../frontend/public/portfolio/projects/estagent/vision/2.jpg
```

The 640 × 1080 JPEG contains three 640 × 360 panels in RGB, depth and segmentation order. The class header lists the six largest predicted regions above 0.9% of the image. On a cache hit the timing header reports the original inference time. It excludes the overlay, JPEG encoding and network transfer. For a fresh export, mount a writable output folder at `/output` and optionally another at `/raw` for the floating-point depth and ADE20K class indices, then run `python inference.py` in the image.

## Model notes

- [RT-MonoDepth-S, Cyclops indoor refinement](https://github.com/whothemann/cyclops-vision-depth) takes a 640 × 192 input. The display uses the per-view 1st and 99th percentiles and a bilateral filter. Bright pixels are near. There is no independent scale calibration for these rooms.
- [SegFormer-B0, ADE20K ONNX](https://huggingface.co/Xenova/segformer-b0-finetuned-ade-512-512) runs at 320 × 192 during a drag and 576 × 320 at rest. The color overlay is a prediction. Mirrors, windows and small objects are common sources of error.
- This is a research demo. The build downloads the pinned exports in `models.py` after checking their hashes. Review the upstream model and third-party license terms before commercial reuse.

The mesh comes from the existing Seoul release. Its SHA-256 is `9ca6574c14ea6db3a707328964813ffe94c7761638ae65269d9d2644124eae2d`.
