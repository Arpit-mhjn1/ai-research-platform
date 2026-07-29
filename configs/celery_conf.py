import os

# ==============================================================================
# CELERY ASYNC WORKER & BEAT CONFIGURATION FOR COGNIDOC ENTERPRISE
# ==============================================================================

# Broker and Result Backend
broker_url = os.getenv("CELERY_BROKER_URL", "redis://localhost:6379/1")
result_backend = os.getenv("CELERY_RESULT_BACKEND", "redis://localhost:6379/2")

# Serialization and Timezone
task_serializer = "json"
result_serializer = "json"
accept_content = ["json"]
timezone = "UTC"
enable_utc = True

# Task execution and concurrency configuration
task_track_started = True
task_time_limit = 1800           # 30 minutes hard timeout per task
task_soft_time_limit = 1500      # 25 minutes soft timeout (raises SoftTimeLimitExceeded)
task_acks_late = True            # Acknowledge only after successful completion
task_reject_on_worker_lost = True

# Worker settings
worker_prefetch_multiplier = 1   # One heavy AI task at a time per worker process
worker_max_tasks_per_child = 50  # Recycle worker after 50 tasks to prevent memory leaks in PyTorch/PyMuPDF

# Task Routing Queue Definitions
task_routes = {
    "tasks.parse_document": {"queue": "document_parsing"},
    "tasks.generate_embeddings": {"queue": "vector_embeddings"},
    "tasks.generate_summary": {"queue": "llm_synthesis"},
    "tasks.generate_presentation": {"queue": "llm_synthesis"},
    "tasks.detect_ai_content": {"queue": "ai_detection"},
    "tasks.translate_document": {"queue": "translation"},
    "tasks.extract_citations": {"queue": "scientific_citations"},
}

# Scheduled / Recurring Tasks (Celery Beat)
beat_schedule = {
    "clean-expired-temp-uploads": {
        "task": "tasks.cleanup_temp_files",
        "schedule": 86400.0,  # Run every 24 hours
    },
    "update-storage-metrics": {
        "task": "tasks.calculate_storage_analytics",
        "schedule": 3600.0,   # Run every hour
    },
}
