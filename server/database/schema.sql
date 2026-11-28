
-- =========================================================
-- NEXORA LOGISTICS MANAGEMENT SYSTEM
-- PostgreSQL database schema
-- Based on approved Project Document Version 1.1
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

COMMIT;
