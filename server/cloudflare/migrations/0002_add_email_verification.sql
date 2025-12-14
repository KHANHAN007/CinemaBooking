-- Add email verification columns to users table
ALTER TABLE users ADD COLUMN verification_token TEXT;
ALTER TABLE users ADD COLUMN verification_expiry TEXT;
