-- Contact and job inquiries, plus admin reply history.
-- Safe to run on an existing Nexora database: it only adds tables and indexes.

CREATE TABLE IF NOT EXISTS contact_messages (
    id SERIAL PRIMARY KEY,
    category VARCHAR(40) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    subject VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'new',
    position_title VARCHAR(120),
    experience_years INT,
    license_no VARCHAR(50),
    location VARCHAR(150),
    cv_original_name VARCHAR(255),
    cv_stored_name VARCHAR(80),
    cv_mime_type VARCHAR(120),
    cv_size_bytes INT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    read_at TIMESTAMP,
    read_by INT,

    CONSTRAINT fk_contact_messages_read_by
        FOREIGN KEY (read_by)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_contact_messages_category
        CHECK (
            category IN (
                'general_inquiry',
                'shipment_inquiry',
                'business_partnership',
                'driver_job_application',
                'other_job_application',
                'technical_support',
                'other'
            )
        ),

    CONSTRAINT chk_contact_messages_status
        CHECK (status IN ('new', 'read', 'replied')),

    CONSTRAINT chk_contact_messages_email
        CHECK (email = LOWER(TRIM(email))),

    CONSTRAINT chk_contact_messages_lengths
        CHECK (
            char_length(full_name) BETWEEN 2 AND 100
            AND char_length(email) BETWEEN 3 AND 150
            AND char_length(phone) BETWEEN 7 AND 20
            AND char_length(subject) BETWEEN 3 AND 150
            AND char_length(message) BETWEEN 10 AND 3000
        ),

    CONSTRAINT chk_contact_messages_experience
        CHECK (
            experience_years IS NULL
            OR (experience_years >= 0 AND experience_years <= 60)
        ),

    CONSTRAINT chk_contact_messages_cv
        CHECK (
            (
                cv_stored_name IS NULL
                AND cv_original_name IS NULL
                AND cv_mime_type IS NULL
                AND cv_size_bytes IS NULL
            )
            OR (
                cv_stored_name IS NOT NULL
                AND cv_original_name IS NOT NULL
                AND cv_mime_type IS NOT NULL
                AND cv_size_bytes > 0
                AND cv_size_bytes <= 2097152
            )
        ),

    CONSTRAINT chk_contact_messages_cv_category
        CHECK (
            cv_stored_name IS NULL
            OR category = 'driver_job_application'
        ),

    CONSTRAINT chk_contact_messages_driver_license
        CHECK (
            category <> 'driver_job_application'
            OR (
                license_no IS NOT NULL
                AND char_length(TRIM(license_no)) BETWEEN 3 AND 50
            )
        ),

    CONSTRAINT chk_contact_messages_other_job_position
        CHECK (
            category <> 'other_job_application'
            OR (
                position_title IS NOT NULL
                AND char_length(TRIM(position_title)) BETWEEN 2 AND 120
            )
        ),

    CONSTRAINT chk_contact_messages_job_fields
        CHECK (
            category IN ('driver_job_application', 'other_job_application')
            OR (
                position_title IS NULL
                AND experience_years IS NULL
                AND license_no IS NULL
                AND location IS NULL
            )
        ),

    CONSTRAINT chk_contact_messages_read
        CHECK (
            (
                status = 'new'
                AND read_at IS NULL
                AND read_by IS NULL
            )
            OR (
                status IN ('read', 'replied')
                AND read_at IS NOT NULL
                AND read_by IS NOT NULL
            )
        )
);

CREATE TABLE IF NOT EXISTS contact_replies (
    id SERIAL PRIMARY KEY,
    message_id INT NOT NULL,
    body TEXT NOT NULL,
    sent_by INT NOT NULL,
    delivery_status VARCHAR(20) NOT NULL,
    error_message TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_contact_replies_message
        FOREIGN KEY (message_id)
        REFERENCES contact_messages(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_contact_replies_sender
        FOREIGN KEY (sent_by)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_contact_replies_delivery
        CHECK (delivery_status IN ('sent', 'failed')),

    CONSTRAINT chk_contact_replies_error
        CHECK (
            (
                delivery_status = 'sent'
                AND error_message IS NULL
            )
            OR (
                delivery_status = 'failed'
                AND error_message IS NOT NULL
                AND char_length(TRIM(error_message)) > 0
            )
        ),

    CONSTRAINT chk_contact_replies_body
        CHECK (
            char_length(TRIM(body)) > 0
            AND char_length(body) <= 5000
        )
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
    ON contact_messages(created_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status
    ON contact_messages(status);

CREATE INDEX IF NOT EXISTS idx_contact_messages_category
    ON contact_messages(category);

CREATE INDEX IF NOT EXISTS idx_contact_replies_message_id
    ON contact_replies(message_id, created_at, id);

CREATE INDEX IF NOT EXISTS idx_contact_messages_read_by
    ON contact_messages(read_by);

CREATE INDEX IF NOT EXISTS idx_contact_replies_sent_by
    ON contact_replies(sent_by);
