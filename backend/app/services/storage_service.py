import os
import boto3
from botocore.exceptions import ClientError
from typing import BinaryIO, Optional
from app.core.config import settings
from app.core.logging import logger
from app.core.exceptions import ExternalServiceException

LOCAL_STORAGE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../storage_data"))


class StorageService:
    """
    Enterprise Object Storage Manager handling S3 and MinIO operations with automatic local disk fallback.
    Supports secure streaming upload, deletion, and presigned URL generation.
    """
    def __init__(self, s3_client=None):
        self.use_local_disk = False
        self.bucket = settings.S3_BUCKET_NAME
        try:
            # Check locally if MinIO port is even reachable before making long blocking boto3 calls (< 10ms)
            if settings.STORAGE_PROVIDER == "minio" and ("localhost" in settings.S3_ENDPOINT_URL or "127.0.0.1" in settings.S3_ENDPOINT_URL):
                import socket
                try:
                    with socket.create_connection(("127.0.0.1", 9000), timeout=0.1):
                        pass
                except Exception:
                    raise ExternalServiceException(message="MinIO port 9000 unreachable locally.")

            from botocore.config import Config
            boto_config = Config(connect_timeout=1, read_timeout=1, retries={"max_attempts": 0})

            self.client = s3_client or boto3.client(
                "s3",
                endpoint_url=settings.S3_ENDPOINT_URL if settings.STORAGE_PROVIDER == "minio" else None,
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
                region_name=settings.AWS_REGION,
                use_ssl=settings.USE_SSL if settings.STORAGE_PROVIDER == "minio" else True,
                config=boto_config
            )
            self._ensure_bucket_exists()
        except Exception as e:
            logger.warning(f"S3/MinIO unreachable ({e}); falling back to local disk storage at {LOCAL_STORAGE_DIR}.")
            self.use_local_disk = True
            os.makedirs(LOCAL_STORAGE_DIR, exist_ok=True)

    def _ensure_bucket_exists(self):
        """Verify that the S3/MinIO bucket exists; create if missing."""
        try:
            self.client.head_bucket(Bucket=self.bucket)
        except ClientError:
            try:
                if settings.AWS_REGION == "us-east-1" or settings.STORAGE_PROVIDER == "minio":
                    self.client.create_bucket(Bucket=self.bucket)
                else:
                    self.client.create_bucket(
                        Bucket=self.bucket,
                        CreateBucketConfiguration={"LocationConstraint": settings.AWS_REGION}
                    )
                logger.info(f"Initialized storage bucket '{self.bucket}' successfully.")
            except Exception as e:
                logger.warning(f"Failed to create bucket '{self.bucket}': {e}; falling back to local disk.")
                self.use_local_disk = True
                os.makedirs(LOCAL_STORAGE_DIR, exist_ok=True)
        except Exception as e:
            logger.warning(f"S3 connection check failed: {e}; falling back to local disk.")
            self.use_local_disk = True
            os.makedirs(LOCAL_STORAGE_DIR, exist_ok=True)

    def upload_file(self, file_obj: BinaryIO, object_key: str, content_type: str = "application/pdf") -> str:
        """
        Upload binary file stream to S3/MinIO or local disk. Returns the unique object key.
        """
        if self.use_local_disk:
            local_path = os.path.join(LOCAL_STORAGE_DIR, object_key)
            os.makedirs(os.path.dirname(local_path), exist_ok=True)
            with open(local_path, "wb") as f:
                f.write(file_obj.read())
            logger.info(f"Saved file locally to '{local_path}'.")
            return object_key

        try:
            self.client.upload_fileobj(
                file_obj,
                self.bucket,
                object_key,
                ExtraArgs={"ContentType": content_type}
            )
            logger.info(f"Uploaded object key '{object_key}' to bucket '{self.bucket}'.")
            return object_key
        except Exception as e:
            logger.warning(f"S3 Upload error ({e}); falling back to local disk.")
            self.use_local_disk = True
            local_path = os.path.join(LOCAL_STORAGE_DIR, object_key)
            os.makedirs(os.path.dirname(local_path), exist_ok=True)
            file_obj.seek(0)
            with open(local_path, "wb") as f:
                f.write(file_obj.read())
            return object_key

    def download_file(self, object_key: str) -> bytes:
        """
        Download object content into memory buffer.
        """
        if self.use_local_disk:
            local_path = os.path.join(LOCAL_STORAGE_DIR, object_key)
            if os.path.exists(local_path):
                with open(local_path, "rb") as f:
                    return f.read()
            raise ExternalServiceException(message=f"Local file not found: {object_key}")

        try:
            response = self.client.get_object(Bucket=self.bucket, Key=object_key)
            return response["Body"].read()
        except Exception as e:
            logger.warning(f"S3 Download error ({e}); checking local disk.")
            local_path = os.path.join(LOCAL_STORAGE_DIR, object_key)
            if os.path.exists(local_path):
                with open(local_path, "rb") as f:
                    return f.read()
            raise ExternalServiceException(message=f"Storage download failed: {str(e)}")

    def delete_file(self, object_key: str) -> bool:
        """
        Delete object key from S3/MinIO bucket or local disk.
        """
        if self.use_local_disk:
            local_path = os.path.join(LOCAL_STORAGE_DIR, object_key)
            if os.path.exists(local_path):
                os.remove(local_path)
                return True
            return False

        try:
            self.client.delete_object(Bucket=self.bucket, Key=object_key)
            logger.info(f"Deleted object key '{object_key}' from bucket '{self.bucket}'.")
            return True
        except Exception as e:
            logger.error(f"S3 Deletion error for '{object_key}': {e}")
            return False

    def generate_presigned_url(self, object_key: str, expiration_seconds: int = 3600) -> str:
        """
        Generate temporary presigned URL or local access route for client viewing.
        """
        if self.use_local_disk:
            return f"/api/v1/documents/download/{object_key}"

        try:
            url = self.client.generate_presigned_url(
                ClientMethod="get_object",
                Params={"Bucket": self.bucket, "Key": object_key},
                ExpiresIn=expiration_seconds,
            )
            return url
        except Exception as e:
            logger.warning(f"Error generating presigned URL ({e}); returning local route.")
            return f"/api/v1/documents/download/{object_key}"
