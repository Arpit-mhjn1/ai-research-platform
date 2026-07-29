import logging
import logging.config
import os
import yaml
from pathlib import Path

# Setup central logger setup helper
def setup_logging(config_path: str = "configs/logging_config.yaml") -> logging.Logger:
    """
    Load structured YAML/JSON logging configuration for CogniDoc Enterprise.
    Falls back to console stream logger if configuration file is not found.
    """
    # Ensure log directory exists if file logging is enabled
    log_dir = Path("logs")
    log_dir.mkdir(exist_ok=True)

    if os.path.exists(config_path):
        with open(config_path, "rt", encoding="utf-8") as f:
            try:
                config = yaml.safe_load(f.read())
                logging.config.dictConfig(config)
            except Exception as e:
                logging.basicConfig(level=logging.INFO)
                logging.error(f"Error loading logging config from {config_path}: {e}")
    else:
        logging.basicConfig(
            level=logging.INFO,
            format="%(asctime)s [%(levelname)s] %(name)s - %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S"
        )

    logger = logging.getLogger("cognidoc")
    logger.info("CogniDoc structured logging setup initialized.")
    return logger


logger = setup_logging()
