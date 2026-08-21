# Docly Enterprise — Production Kubernetes (`k8s/`) Manifests

This directory contains production-ready Kubernetes manifests for deploying the **Docly AI Research and Documental Intelligence Research & Documental Intelligence Platform** to any compliant cluster (AWS EKS, GCP GKE, Azure AKS, or bare-metal K3s/RKE2).

---

## 📁 Manifest Directory Structure

```text
k8s/
├── 00-namespace.yaml              # cognidoc-prod Namespace, ResourceQuota & LimitRange
├── 01-configmap.yaml              # System settings (Database, Redis, Qdrant, MinIO hosts)
├── 02-secrets.yaml                # Opaque Secret template for passwords & API keys
├── 03-postgres-statefulset.yaml   # PostgreSQL 16 + pgvector StatefulSet + Service + PVC
├── 04-qdrant-statefulset.yaml     # Qdrant Vector DB StatefulSet (HTTP 6333 / gRPC 6334) + PVC
├── 05-redis-deployment.yaml       # Redis 7 Alpine Deployment + Service + PVC
├── 06-minio-statefulset.yaml      # MinIO Object Storage StatefulSet (API 9000 / Console 9001) + PVC
├── 07-backend-deployment.yaml     # FastAPI Deployment (3-15 replicas via HPA) + probes & non-root user
├── 08-celery-workers-deployment.yaml # Celery background workers (2-10 replicas via HPA)
├── 09-frontend-deployment.yaml    # Next.js 15 Standalone Frontend (3-12 replicas via HPA)
└── 10-ingress.yaml                # NGINX Ingress controller with TLS & SSE unbuffered streaming
```

---

## 🚀 One-Command Cluster Application

To apply the entire production stack in sequence:

```bash
# 1. Apply Namespace, Quotas, and Limits
kubectl apply -f k8s/00-namespace.yaml

# 2. Apply ConfigMap & Secrets (Make sure to override Secrets via SealedSecrets / Vault in prod)
kubectl apply -f k8s/01-configmap.yaml
kubectl apply -f k8s/02-secrets.yaml

# 3. Apply Stateful Storage Tier (PostgreSQL, Qdrant, Redis, MinIO)
kubectl apply -f k8s/03-postgres-statefulset.yaml
kubectl apply -f k8s/04-qdrant-statefulset.yaml
kubectl apply -f k8s/05-redis-deployment.yaml
kubectl apply -f k8s/06-minio-statefulset.yaml

# 4. Wait for storage pods to report Ready
kubectl get pods -n cognidoc-prod -w

# 5. Apply Application Services & Autoscalers
kubectl apply -f k8s/07-backend-deployment.yaml
kubectl apply -f k8s/08-celery-workers-deployment.yaml
kubectl apply -f k8s/09-frontend-deployment.yaml

# 6. Apply Ingress Controller Route Splitter
kubectl apply -f k8s/10-ingress.yaml
```

---

## 🔒 Security & Performance Features

1. **Non-Root Pod Execution**: All containers (`backend`, `frontend`, `workers`) run under unprivileged system UIDs (`10001` for Python, `1001` for Node).
2. **Server-Sent Events (SSE) Optimization**: `10-ingress.yaml` explicitly disables NGINX proxy buffering (`nginx.ingress.kubernetes.io/proxy-buffering: "off"`), guaranteeing word-by-word streaming across our RAG chat.
3. **Horizontal Pod Autoscaling (HPA)**: Both API (`07-backend-deployment.yaml`), Celery Workers (`08-celery-workers-deployment.yaml`), and Frontend (`09-frontend-deployment.yaml`) dynamically scale pods based on CPU/Memory thresholds.
