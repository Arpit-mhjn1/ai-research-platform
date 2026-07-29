# ==============================================================================
# Multi-Stage Production Dockerfile for CogniDoc Celery Background Workers
# Base OS: Debian Bookworm Slim (Python 3.11)
# Handles heavy document ingestion (PyMuPDF), RAG embeddings, PPTX compilation & NLP
# ==============================================================================

# ------------------------------------------------------------------------------
# STAGE 1: Builder (Compile worker dependencies and PyMuPDF C/C++ extensions)
# ------------------------------------------------------------------------------
FROM python:3.11-slim-bookworm as builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    VIRTUAL_ENV=/opt/venv

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    gcc \
    g++ \
    libpq-dev \
    python3-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

RUN python -m venv $VIRTUAL_ENV
ENV PATH="$VIRTUAL_ENV/bin:$PATH"

WORKDIR /build
COPY workers/requirements.txt .
RUN pip install --upgrade pip setuptools wheel && \
    pip install -r requirements.txt

# ------------------------------------------------------------------------------
# STAGE 2: Runner (Isolated Celery execution container)
# ------------------------------------------------------------------------------
FROM python:3.11-slim-bookworm as runner

LABEL maintainer="CogniDoc Architecture Team <architecture@cognidoc.ai>" \
      service="cognidoc-celery-worker" \
      version="2.0.0"

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    VIRTUAL_ENV=/opt/venv \
    PATH="/opt/venv/bin:$PATH" \
    APP_ENV="production" \
    PYTHONPATH="/app"

RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    curl \
    ca-certificates \
    libmagic1 \
    && rm -rf /var/lib/apt/lists/*

RUN groupadd -g 10001 cognidoc && \
    useradd -u 10001 -g cognidoc -s /bin/bash -m -d /home/cognidoc cognidoc

WORKDIR /app

# Copy compiled virtualenv from builder stage
COPY --from=builder --chown=cognidoc:cognidoc /opt/venv /opt/venv

# Copy backend codebase into /app so workers can import app.models, app.services, and app.core
COPY --chown=cognidoc:cognidoc backend /app

RUN mkdir -p /app/storage /app/scratch && chown -R cognidoc:cognidoc /app/storage /app/scratch

USER cognidoc

# Container healthcheck querying Celery worker status via celery inspect ping
HEALTHCHECK --interval=45s --timeout=15s --start-period=30s --retries=3 \
    CMD celery -A app.core.celery_app inspect ping -d celery@$HOSTNAME || exit 1

# Launch multi-queue Celery worker supporting concurrent ingestion and RAG tasks
CMD ["celery", "-A", "app.core.celery_app", "worker", "--loglevel=INFO", "-Q", "default,parser,rag,heavy", "--concurrency=4", "--prefetch-multiplier=1"]
