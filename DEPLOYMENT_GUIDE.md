# CogniDoc Enterprise — Comprehensive Production Deployment & DevOps Guide

Welcome to the official deployment and operations manual for **CogniDoc Enterprise (AI Research & Documental Intelligence Platform)**. This document provides step-by-step instructions for multi-stage Docker builds, local Docker Compose orchestration, AWS EKS / Kubernetes production rollouts, horizontal autoscaling, and disaster recovery.

---

## 🏗 1. Multi-Stage Docker Build Architecture

All services are containerized using **multi-stage builds** (`builder` -> `runner`) that strip away compilers (`gcc`, `g++`) and development headers (`libpq-dev`), reducing image size by up to 65% and mitigating CVE surface areas.

### A. Backend & Celery Workers (`Python 3.11 Slim Bookworm`)
- **Stage 1 (`builder`)**: Installs build tools and compiles C extensions (`asyncpg`, `psycopg2`, `PyMuPDF`) into `/opt/venv`.
- **Stage 2 (`runner`)**: Copies `/opt/venv` into a fresh `python:3.11-slim-bookworm` container, installs minimal runtime client libraries (`libpq5`, `curl`), creates unprivileged user `cognidoc` (UID 10001), and configures healthchecks (`curl -f http://localhost:8000/health`).

### B. Next.js 15 Frontend (`Node 20 Alpine Standalone`)
- **Stage 1 (`deps`)**: Installs exact dependencies via `npm install --legacy-peer-deps`.
- **Stage 2 (`builder`)**: Compiles Next.js standalone server (`next build` with `output: "standalone"`).
- **Stage 3 (`runner`)**: Copies only `/public`, `.next/standalone`, and `.next/static` into a lightweight `node:20-alpine` image running under unprivileged user `nextjs` (UID 1001).

To build Docker images locally or inside your CI/CD pipeline:
```bash
# Build FastAPI Backend
docker build -t cognidoc/backend:2.0.0 -f backend/Dockerfile backend/

# Build Celery Workers
docker build -t cognidoc/celery-worker:2.0.0 -f workers/Dockerfile .

# Build Next.js Standalone Frontend
docker build -t cognidoc/frontend:2.0.0 -f frontend/Dockerfile frontend/
```

---

## 🐳 2. Local & On-Premises Orchestration (`docker-compose.yml`)

For local development or single-server VM deployments, execute:
```bash
# Launch full 7-service stack (Postgres/pgvector, Qdrant, Redis, MinIO, API, Celery, Frontend)
docker compose up -d --build

# Check container health and logs
docker compose ps
docker compose logs -f api celery-worker
```

| Service | Host Port | Internal Port | Description |
| :--- | :--- | :--- | :--- |
| `frontend` | `3000` | `3000` | Next.js 15 Web UI & Dashboard |
| `api` | `8000` | `8000` | FastAPI v1 REST Endpoints |
| `postgres` | `5432` | `5432` | PostgreSQL 16 with `pgvector` |
| `qdrant` | `6333` | `6333` / `6334` | Qdrant Vector Store (HTTP/gRPC) |
| `redis` | `6379` | `6379` | Celery Broker & Result Backend |
| `minio` | `9000` / `9001` | `9000` / `9001` | S3 Object Storage API & Web Console |

---

## ☸️ 3. AWS EKS / Production Kubernetes Deployment (`k8s/`)

The `k8s/` directory contains self-contained manifests targeting high-availability production clusters.

### A. Pre-requisites & Storage Classes
Ensure your cluster has a default `StorageClass` (`gp3` on AWS EKS or `pd-ssd` on GKE) so that `PersistentVolumeClaims` (`100Gi` for Postgres, `50Gi` for Qdrant, `200Gi` for MinIO) bind automatically.

### B. Deployment Sequence
```bash
# 1. Namespace & Resource Quotas
kubectl apply -f k8s/00-namespace.yaml

# 2. ConfigMaps & Secrets
kubectl apply -f k8s/01-configmap.yaml
kubectl apply -f k8s/02-secrets.yaml

# 3. Stateful Storage Tier
kubectl apply -f k8s/03-postgres-statefulset.yaml
kubectl apply -f k8s/04-qdrant-statefulset.yaml
kubectl apply -f k8s/05-redis-deployment.yaml
kubectl apply -f k8s/06-minio-statefulset.yaml

# 4. Wait for database readiness
kubectl rollout status statefulset/cognidoc-postgres -n cognidoc-prod
kubectl rollout status statefulset/cognidoc-qdrant -n cognidoc-prod

# 5. Application Tier & Autoscalers
kubectl apply -f k8s/07-backend-deployment.yaml
kubectl apply -f k8s/08-celery-workers-deployment.yaml
kubectl apply -f k8s/09-frontend-deployment.yaml

# 6. Ingress Route Splitter
kubectl apply -f k8s/10-ingress.yaml
```

### C. Horizontal Pod Autoscaling (HPA) Verification
Once running, verify HPA targets:
```bash
kubectl get hpa -n cognidoc-prod
# cognidoc-backend-hpa        3/15    CPU 70%, Mem 80%
# cognidoc-celery-worker-hpa  2/10    CPU 75%
# cognidoc-frontend-hpa       3/12    CPU 65%
```

---

## ⚡ 4. Celery & Worker Performance Tuning

For high-throughput document ingestion across massive multi-page research corpora:
1. **Queue Routing**: Workers listen on `-Q default,parser,rag,heavy`. Heavy parsing (`parser_service.py`) and embeddings (`rag_service.py`) run inside isolated child processes (`--concurrency=4`).
2. **Prefetch Multiplier**: Set to `--prefetch-multiplier=1` inside `workers/Dockerfile` to prevent single workers from hoarding long-running PDF parsing jobs while other worker replicas sit idle.
3. **Memory Limits**: Kubernetes sets memory limit to `8Gi` per worker pod (`k8s/08-celery-workers-deployment.yaml`), preventing PyMuPDF out-of-memory crashes during 500+ page PDF vectorization.

---

## 🛡 5. Disaster Recovery & Backup Strategy

1. **PostgreSQL / pgvector Backups**:
   ```bash
   # Automated daily dump inside StatefulSet
   kubectl exec -t cognidoc-postgres-0 -n cognidoc-prod -- pg_dump -U postgres cognidoc_db | gzip > cognidoc_backup_$(date +%F).sql.gz
   ```
2. **Qdrant Snapshot Export**:
   ```bash
   # Trigger Qdrant snapshot API
   curl -X POST "http://cognidoc-qdrant-service:6333/collections/cognidoc_corpus_v1/snapshots"
   ```
3. **MinIO / S3 Mirroring**: Use `mc mirror` to replicate buckets across multi-region disaster recovery storage targets.
