import multiprocessing
import os

# ==============================================================================
# GUNICORN ENTERPRISE PRODUCTION CONFIGURATION FOR FASTAPI (UVICORN WORKERS)
# ==============================================================================

# Bind address and port
bind = os.getenv("GUNICORN_BIND", "0.0.0.0:8000")

# Worker configuration
workers_per_core = float(os.getenv("WORKERS_PER_CORE", "1"))
default_web_concurrency = workers_per_core * multiprocessing.cpu_count()
if default_web_concurrency < 2:
    default_web_concurrency = 2
workers = int(os.getenv("WEB_CONCURRENCY", default_web_concurrency))
worker_class = "uvicorn.workers.UvicornWorker"

# Timeout configurations
timeout = int(os.getenv("GUNICORN_TIMEOUT", "600"))
keepalive = int(os.getenv("GUNICORN_KEEPALIVE", "5"))
graceful_timeout = int(os.getenv("GUNICORN_GRACEFUL_TIMEOUT", "30"))

# Logging configurations
accesslog = os.getenv("GUNICORN_ACCESS_LOG", "-")
errorlog = os.getenv("GUNICORN_ERROR_LOG", "-")
loglevel = os.getenv("GUNICORN_LOG_LEVEL", "info")
access_log_format = '%(h)s %(l)s %(u)s %(t)s "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s" %(D)sµs'

# Process management
daemon = False
pidfile = os.getenv("GUNICORN_PIDFILE", None)
umask = 0o022
user = None
group = None
preload_app = True

def on_starting(server):
    """Event hook called before the master process is initialized."""
    server.log.info("CogniDoc Enterprise FastAPI server starting via Gunicorn...")

def post_fork(server, worker):
    """Event hook called right after a worker has been forked."""
    server.log.info(f"Worker spawned (pid: {worker.pid})")

def worker_exit(server, worker):
    """Event hook called right after a worker exits."""
    server.log.info(f"Worker exited (pid: {worker.pid})")
