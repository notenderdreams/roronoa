-- Report ID counter. Starts at 10: seed data hardcodes LF-2026-000001 to 000003.
-- IF NOT EXISTS: older databases already have it, created by the seed script.
CREATE SEQUENCE IF NOT EXISTS found_report_seq START WITH 10;
