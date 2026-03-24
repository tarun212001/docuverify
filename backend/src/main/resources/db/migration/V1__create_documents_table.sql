CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE documents (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_filename   VARCHAR(255) NOT NULL,
    image_url           TEXT NOT NULL,
    content_type        VARCHAR(100) NOT NULL,
    document_type       VARCHAR(50)  NOT NULL,
    status              VARCHAR(50)  NOT NULL DEFAULT 'PENDING',
    ai_extracted_fields JSONB,
    confirmed_fields    JSONB,
    corrections_delta   JSONB,
    confidence_score    DOUBLE PRECISION,
    failure_reason      TEXT,
    uploaded_at         TIMESTAMP NOT NULL DEFAULT NOW(),
    processed_at        TIMESTAMP,
    confirmed_at        TIMESTAMP
);

CREATE INDEX idx_documents_status      ON documents(status);
CREATE INDEX idx_documents_type        ON documents(document_type);
CREATE INDEX idx_documents_uploaded_at ON documents(uploaded_at DESC);
