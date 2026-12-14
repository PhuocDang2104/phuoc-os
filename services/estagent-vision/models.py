"""Fetch immutable public ONNX exports during the image build."""
import hashlib
from pathlib import Path
from urllib.request import urlopen

DEPTH = "https://raw.githubusercontent.com/whothemann/cyclops-vision-depth/9e6873899e79ee84bfde1fd17b3851994202a53a/"
SEG = "https://huggingface.co/Xenova/segformer-b0-finetuned-ade-512-512/resolve/d3e5499fa8701ff0453ca940a8dfeae39b2f1504/"


def fetch(url, name, sha):
    with urlopen(url, timeout=90) as response:
        data = response.read()
    if hashlib.sha256(data).hexdigest() != sha:
        raise RuntimeError(f"Unexpected digest for {name}")
    Path(name).write_bytes(data)


if __name__ == "__main__":
    fetch(DEPTH + "depth_model_pi.onnx", "depth.onnx",
          "e7a56a1bcdc78ea683d1ba1dd62b5ca206b0f86a270c40be49b0804a77614c0c")
    fetch(SEG + "onnx/model.onnx", "model.onnx",
          "3e5c18a4be395f16646438d54c42377ddc202edfa33d5eced0c9506de75c44c2")
    fetch(SEG + "config.json", "config.json",
          "435799652b2b64c3e422dea20fed4c59651dae9f0e291fd885e9e067fee0ce2a")
