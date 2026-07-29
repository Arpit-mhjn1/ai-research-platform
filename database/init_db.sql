-- =============================================================================
-- COGNIDOC ENTERPRISE — DATABASE INITIALIZATION SCRIPT
-- Executes when the PostgreSQL Docker container starts up for the first time.
-- =============================================================================

-- Enable uuid-ossp extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgvector extension for high-performance vector similarity search
CREATE EXTENSION IF NOT EXISTS vector;

-- Enable pg_trgm for fuzzy text and keyword search across documents
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Set default timezone to UTC
ALTER DATABASE cognidoc_db SET timezone TO 'UTC';

-- Comment on database
COMMENT ON DATABASE cognidoc_db IS 'AI Research & Documental Intelligence Platform PostgreSQL Database with pgvector';
