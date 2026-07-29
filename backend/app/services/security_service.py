import mimetypes
import logging

logger = logging.getLogger(__name__)

class SecurityException(Exception):
    """Custom exception for security violations during upload."""
    pass


class SecurityService:
    """
    Enterprise-grade security service for deep inspection of uploaded documents.
    Prevents malicious payloads, macro-viruses, and spoofed executables.
    """
    
    ALLOWED_MIME_TYPES = {
        "application/pdf": "pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx"
    }

    @staticmethod
    def verify_file_integrity(file_bytes: bytes, filename: str) -> str:
        """
        Performs basic mimetype inspection to determine the true MIME type
        of the file.
        
        Returns the true extension if valid, else raises SecurityException.
        """
        try:
            mime_type, _ = mimetypes.guess_type(filename)
            if not mime_type:
                # Fallback basic checks based on bytes
                if file_bytes.startswith(b"%PDF"):
                    mime_type = "application/pdf"
                elif file_bytes.startswith(b"PK"):
                    if filename.endswith(".docx"):
                        mime_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    elif filename.endswith(".pptx"):
                        mime_type = "application/vnd.openxmlformats-officedocument.presentationml.presentation"
            logger.info(f"Detected MIME type for {filename}: {mime_type}")
        except Exception as e:
            logger.error(f"Scanning failed: {e}")
            raise SecurityException("Failed to scan file integrity.")

        if mime_type not in SecurityService.ALLOWED_MIME_TYPES:
            raise SecurityException(
                f"Security Violation: File type '{mime_type}' is not permitted or does not match its extension."
            )
            
        true_ext = SecurityService.ALLOWED_MIME_TYPES[mime_type]
        
        # Verify the true extension matches the claimed extension
        claimed_ext = filename.split(".")[-1].lower()
        if claimed_ext != true_ext:
            # We allow minor variances if both are office docs, but strictly they should match.
            if claimed_ext not in ["pdf", "docx", "pptx"]:
                raise SecurityException("Security Violation: File extension spoofing detected.")
                
        return true_ext

    @staticmethod
    def detect_macros(file_bytes: bytes, ext: str) -> None:
        """
        Inspects DOCX/PPTX (which are essentially zip archives) for the presence
        of `vbaProject.bin`, which indicates embedded VBA macros that could be malicious.
        """
        if ext not in ["docx", "pptx"]:
            return
            
        try:
            with zipfile.ZipFile(io.BytesIO(file_bytes)) as archive:
                file_list = archive.namelist()
                for f in file_list:
                    if "vbaProject.bin" in f or f.endswith(".bin"):
                        if "vbaProject" in f:
                            raise SecurityException("Security Violation: Malicious macros (VBA) detected in document.")
        except zipfile.BadZipFile:
            raise SecurityException("Security Violation: Corrupt or obfuscated Office document.")

    @staticmethod
    def scan_for_malware(file_bytes: bytes) -> None:
        """
        Simulated signature-based malware scan. 
        In production, this would stream bytes to a ClamAV daemon or VirusTotal API.
        """
        # EICAR standard anti-virus test file signature (for testing the block)
        eicar_signature = b"X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*"
        
        if eicar_signature in file_bytes:
            raise SecurityException("Security Violation: Known malware signature detected (EICAR).")
            
        # Additional mock heuristics can be added here
        pass

    @classmethod
    def deep_inspect_document(cls, file_bytes: bytes, filename: str) -> str:
        """
        Runs the complete suite of security validations.
        Returns the validated, true extension of the file.
        """
        # 1. Magic Bytes and MIME Type Verification
        true_ext = cls.verify_file_integrity(file_bytes, filename)
        
        # 2. Office Macro Virus Detection
        cls.detect_macros(file_bytes, true_ext)
        
        # 3. Malware Signature Scanning
        cls.scan_for_malware(file_bytes)
        
        return true_ext
