-- Migration: Add screening_format and age_rating to movies table
-- Created: 2025-12-13

-- Add screening_format column
ALTER TABLE movies ADD COLUMN screening_format TEXT CHECK(screening_format IN ('2D', '3D', 'IMAX2D', '4DX', 'ScreenX')) DEFAULT '2D';

-- Add age_rating column  
ALTER TABLE movies ADD COLUMN age_rating TEXT CHECK(age_rating IN ('P', 'K', 'T13', 'T16', 'T18', 'C')) DEFAULT 'P';

-- Update existing movies with appropriate values (optional, based on current data)
UPDATE movies SET screening_format = '2D', age_rating = 'T13' WHERE screening_format IS NULL;
