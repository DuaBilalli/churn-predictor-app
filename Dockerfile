FROM python:3.14-slim

WORKDIR /app

COPY api/requirements.txt api/requirements.txt
RUN pip install --no-cache-dir -r api/requirements.txt

COPY src/ src/
COPY api/ api/
COPY models/ models/

CMD uvicorn api.main:app --host 0.0.0.0 --port ${PORT:-8000}