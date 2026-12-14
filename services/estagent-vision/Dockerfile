FROM python:3.12-slim AS weights
WORKDIR /models
COPY models.py .
RUN python models.py

FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 OPENBLAS_NUM_THREADS=1
WORKDIR /srv
RUN pip install --no-cache-dir numpy==2.3.5 opencv-python-headless==4.13.0.92 onnxruntime==1.23.2 fastapi==0.142.1 uvicorn==0.54.0
COPY --from=weights /models /models
COPY inference.py server.py ./
USER 10001:10001
HEALTHCHECK --interval=30s --timeout=4s --start-period=10s CMD ["python","-c","import urllib.request;urllib.request.urlopen('http://127.0.0.1:8080/vision/health',timeout=2)"]
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8080", "--no-access-log", "--limit-concurrency", "20"]
