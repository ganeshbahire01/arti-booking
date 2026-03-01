-- ============================================
-- AARTI BOOKING SYSTEM - Database Schema
-- Run this in your Neon DB SQL Editor
-- ============================================

-- Villages table
CREATE TABLE IF NOT EXISTS villages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Devotees table
CREATE TABLE IF NOT EXISTS devotees (
    id SERIAL PRIMARY KEY,
    village_id INTEGER NOT NULL REFERENCES villages(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    mobile_number VARCHAR(15) NOT NULL UNIQUE,
    basic_details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Aarti bookings table
CREATE TABLE IF NOT EXISTS aarti_bookings (
    id SERIAL PRIMARY KEY,
    village_id INTEGER NOT NULL REFERENCES villages(id) ON DELETE CASCADE,
    devotee_id INTEGER NOT NULL REFERENCES devotees(id) ON DELETE CASCADE,
    booking_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    -- Ensure one booking per village per date
    UNIQUE(village_id, booking_date)
);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_devotees_village ON devotees(village_id);
CREATE INDEX IF NOT EXISTS idx_devotees_mobile ON devotees(mobile_number);
CREATE INDEX IF NOT EXISTS idx_bookings_village_date ON aarti_bookings(village_id, booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON aarti_bookings(booking_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON aarti_bookings(status);

-- Seed some sample villages (optional)
INSERT INTO villages (name) VALUES
    ('कोंढाणपूर'),
    ('शिवनेरी'),
    ('रायगड'),
    ('प्रतापगड'),
    ('सिंहगड')
ON CONFLICT (name) DO NOTHING;

-- App settings table (key-value store for admin toggles)
CREATE TABLE IF NOT EXISTS app_settings (
    setting_key VARCHAR(100) PRIMARY KEY,
    setting_value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed SMS toggle (OFF by default to prevent accidental charges)
INSERT INTO app_settings (setting_key, setting_value) VALUES
    ('sms_enabled', 'false')
ON CONFLICT (setting_key) DO NOTHING;
