
-- =========================================================
-- NEXORA LOGISTICS MANAGEMENT SYSTEM
-- PostgreSQL database schema
-- Based on the Version 1.1 proposal
-- =========================================================

BEGIN;

-- 1. USERS
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    token_version INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_users_email_normalized
        CHECK (email = LOWER(TRIM(email))),

    CONSTRAINT chk_users_role
        CHECK (role IN ('admin', 'staff', 'driver')),

    CONSTRAINT chk_users_token_version
        CHECK (token_version >= 0)
);

-- 2. DRIVERS
CREATE TABLE drivers (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    license_no VARCHAR(50) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'available',

    CONSTRAINT fk_drivers_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_drivers_status
        CHECK (status IN ('available', 'busy', 'inactive'))
);

-- 3. VEHICLES
CREATE TABLE vehicles (
    id SERIAL PRIMARY KEY,
    plate_no VARCHAR(20) NOT NULL UNIQUE,
    type VARCHAR(50),
    capacity_kg NUMERIC,
    status VARCHAR(20) NOT NULL DEFAULT 'available',

    CONSTRAINT chk_vehicles_capacity
        CHECK (capacity_kg IS NULL OR capacity_kg > 0),

    CONSTRAINT chk_vehicles_status
        CHECK (status IN ('available', 'in_use', 'unavailable'))
);

-- 4. SHIPMENTS
CREATE TABLE shipments (
    id SERIAL PRIMARY KEY,
    tracking_number VARCHAR(35) NOT NULL UNIQUE,
    sender_name VARCHAR NOT NULL,
    sender_phone VARCHAR NOT NULL,
    receiver_name VARCHAR NOT NULL,
    receiver_phone VARCHAR NOT NULL,
    origin VARCHAR(150) NOT NULL,
    destination VARCHAR(150) NOT NULL,
    description TEXT,
    weight_kg NUMERIC,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_by INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_shipments_creator
        FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_shipments_weight
        CHECK (weight_kg IS NULL OR weight_kg > 0),

    CONSTRAINT chk_shipments_status
        CHECK (
            status IN (
                'pending',
                'assigned',
                'picked_up',
                'in_transit',
                'delivered',
                'cancelled',
                'failed'
            )
        )
);

-- 5. ASSIGNMENTS
CREATE TABLE assignments (
    id SERIAL PRIMARY KEY,
    shipment_id INT NOT NULL,
    driver_id INT NOT NULL,
    vehicle_id INT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    assigned_at TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_assignments_shipment
        FOREIGN KEY (shipment_id)
        REFERENCES shipments(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_assignments_driver
        FOREIGN KEY (driver_id)
        REFERENCES drivers(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_assignments_vehicle
        FOREIGN KEY (vehicle_id)
        REFERENCES vehicles(id)
        ON DELETE RESTRICT
);

-- 6. SHIPMENT STATUS HISTORY
CREATE TABLE shipment_status_history (
    id SERIAL PRIMARY KEY,
    shipment_id INT NOT NULL,
    status VARCHAR(20) NOT NULL,
    note TEXT,
    changed_by INT NOT NULL,
    changed_at TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_history_shipment
        FOREIGN KEY (shipment_id)
        REFERENCES shipments(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_history_user
        FOREIGN KEY (changed_by)
        REFERENCES users(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_history_status
        CHECK (
            status IN (
                'pending',
                'assigned',
                'picked_up',
                'in_transit',
                'delivered',
                'cancelled',
                'failed'
            )
        ),

    CONSTRAINT chk_failed_history_note
        CHECK (
            status <> 'failed'
            OR (
                note IS NOT NULL
                AND LENGTH(TRIM(note)) > 0
            )
        )
);

-- =========================================================
-- INDEXES
-- =========================================================

-- Shipment filtering and dashboard queries
CREATE INDEX idx_shipments_status
    ON shipments(status);

CREATE INDEX idx_shipments_created_at
    ON shipments(created_at);

CREATE INDEX idx_shipments_created_by
    ON shipments(created_by);

-- Driver and vehicle availability queries
CREATE INDEX idx_drivers_status
    ON drivers(status);

CREATE INDEX idx_vehicles_status
    ON vehicles(status);

-- Shipment timeline retrieval
CREATE INDEX idx_history_shipment_changed_at
    ON shipment_status_history(shipment_id, changed_at);

-- Full foreign-key indexes for assignment history/lookups
CREATE INDEX idx_assignments_shipment_id
    ON assignments(shipment_id);

CREATE INDEX idx_assignments_driver_id
    ON assignments(driver_id);

CREATE INDEX idx_assignments_vehicle_id
    ON assignments(vehicle_id);

CREATE INDEX idx_history_changed_by
    ON shipment_status_history(changed_by);

-- Prevent conflicting active assignments
CREATE UNIQUE INDEX idx_assignments_active_shipment
    ON assignments(shipment_id)
    WHERE is_active = TRUE;

CREATE UNIQUE INDEX idx_assignments_active_driver
    ON assignments(driver_id)
    WHERE is_active = TRUE;

CREATE UNIQUE INDEX idx_assignments_active_vehicle
    ON assignments(vehicle_id)
    WHERE is_active = TRUE;

-- 7. CONTACT INQUIRIES AND ADMIN REPLIES
CREATE TABLE contact_messages (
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

CREATE TABLE contact_replies (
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

CREATE INDEX idx_contact_messages_created_at
    ON contact_messages(created_at DESC, id DESC);

CREATE INDEX idx_contact_messages_status
    ON contact_messages(status);

CREATE INDEX idx_contact_messages_category
    ON contact_messages(category);

CREATE INDEX idx_contact_replies_message_id
    ON contact_replies(message_id, created_at, id);

CREATE INDEX idx_contact_messages_read_by
    ON contact_messages(read_by);

CREATE INDEX idx_contact_replies_sent_by
    ON contact_replies(sent_by);

CREATE TABLE schema_migrations (
    version VARCHAR(100) PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO schema_migrations (version)
VALUES ('001_contact_inquiries');

COMMIT;
