# ==============================================================================
# Multi-Stage Production Dockerfile for CogniDoc FastAPI Backend Service
# Base OS: Debian Bookworm Slim (Python 3.11)
# ==============================================================================

# ------------------------------------------------------------------------------
# STAGE 1: Builder (Compile dependencies and wheels inside isolated virtualenv)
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
    libpq-dev \
    python3-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

RUN python -m venv $VIRTUAL_ENV
ENV PATH="$VIRTUAL_ENV/bin:$PATH"

WORKDIR /build
COPY requirements.txt .
RUN pip install --upgrade pip setuptools wheel && \
    pip install -r requirements.txt

# ------------------------------------------------------------------------------
# STAGE 2: Runner (Minimal production image with non-root user and security hardened)
# ------------------------------------------------------------------------------
FROM python:3.11-slim-bookworm as runner

LABEL maintainer="CogniDoc Architecture Team <architecture@cognidoc.ai>" \
      service="cognidoc-backend-api" \
      version="2.0.0"

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    VIRTUAL_ENV=/opt/venv \
    PATH="/opt/venv/bin:$PATH" \
    APP_ENV="production" \
    PORT=8000

# Install minimal runtime libraries (PostgreSQL client lib & curl for healthcheck)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    curl \
    ca-certificates \
    libmagic1 \
    && rm -rf /var/lib/apt/lists/*

# Create non-root system user and group (`cognidoc:cognidoc` UID/GID 10001)
RUN groupadd -g 10001 cognidoc && \
    useradd -u 10001 -g cognidoc -s /bin/bash -m -d /home/cognidoc cognidoc

WORKDIR /app

# Copy compiled virtualenv from builder stage
COPY --from=builder --chown=cognidoc:cognidoc /opt/venv /opt/venv

# Copy backend codebase and set ownership
COPY --chown=cognidoc:cognidoc . /app

# Create temporary upload/scratch directories inside app root with proper permissions
RUN mkdir -p /app/storage /app/scratch && chown -R cognidoc:cognidoc /app/storage /app/scratch

USER cognidoc

EXPOSE 8000

# Container healthcheck (queries /health endpoint every 30 seconds)
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# Launch production server using Uvicorn worker inside Gunicorn or direct Uvicorn
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4", "--proxy-headers", "--forwarded-allow-ips", "*"]
