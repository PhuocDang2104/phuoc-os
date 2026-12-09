# Research video previews

The portfolio uses the following reference demos. The published MP4s and poster
frames are silent portrait adaptations at 288 × 512.

| Mode | Source | Adaptation |
| --- | --- | --- |
| Segmentation | [VisionPilot by Julian Stamm](https://github.com/visionpilot-project/VisionPilot/blob/main/media/demo_gifs/segmentation.gif), [MIT](https://github.com/visionpilot-project/VisionPilot/blob/main/LICENSE) | Trimmed and stacked the front-camera segmentation and RGB views from the BeamNG.tech simulation. |
| 3D & Object | [MediaPipe Objectron](https://research.google/blog/real-time-3d-object-detection-on-mobile-devices-with-mediapipe/), [cup demo](https://mediapipe.dev/images/mobile/objectron_cup_android_gpu.gif), [Apache 2.0](https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE) | Resized and padded the portrait clip. The MediaPipe mark is visible. |
| Depth | [Pexels footage 4511004](https://videos.pexels.com/video-files/4511004/4511004-uhd_3840_2160_24fps.mp4), [Pexels License](https://www.pexels.com/license/), with [Depth Anything V2 Small](https://huggingface.co/onnx-community/depth-anything-v2-small) | Ran relative-depth inference offline and stacked the RGB crop above the colorized depth map. The model weights are not part of the site. |
| Sensor Fusion | [LiDAR Camera Fusion Lab by Kaveeshwara Bandara](https://github.com/KaveeshwaraBandara/lidar-cam-fusion-lab#live-overlay), [MIT](https://github.com/KaveeshwaraBandara/lidar-cam-fusion-lab/blob/main/LICENSE) | Stacked the Go2 camera tracking overlay and the ground-plane track view. |
| Control & SLAM | [AutoX-SemMap by IRVLUTD](https://github.com/IRVLUTD/AutoX-SemMap/blob/main/media/exploration.mp4), [MIT](https://github.com/IRVLUTD/AutoX-SemMap/blob/main/LICENSE) | Trimmed and stacked the simulated environment and the map built during exploration. |

License notices are bundled in [LICENSES.txt](LICENSES.txt).
