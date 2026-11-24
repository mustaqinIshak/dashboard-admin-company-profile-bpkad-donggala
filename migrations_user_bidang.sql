-- ============================================================================
-- USER BIDANG IMPLEMENTATION - DATABASE MIGRATION
-- ============================================================================
-- Tanggal: 2026-11-24
-- Deskripsi: Membuat table user_bidangs untuk mendukung multiple bidang per user
-- Status: Ready to Execute
-- ============================================================================

-- ============================================================================
-- 1. CREATE TABLE user_bidangs
-- ============================================================================
CREATE TABLE IF NOT EXISTS user_bidangs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT 'Primary Key',
  user_id INT UNSIGNED NOT NULL COMMENT 'Reference ke users.id',
  bidang_id INT UNSIGNED NOT NULL COMMENT 'Reference ke bidangs.id',
  is_primary BOOLEAN DEFAULT FALSE COMMENT 'Bidang utama user (hanya satu per user)',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created timestamp',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated timestamp',
  deleted_at TIMESTAMP NULL COMMENT 'Soft delete timestamp',
  
  -- Foreign Keys
  CONSTRAINT fk_user_bidangs_user_id 
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_bidangs_bidang_id 
    FOREIGN KEY (bidang_id) REFERENCES bidangs(id) ON DELETE RESTRICT,
  
  -- Indexes for performance
  INDEX idx_user_id (user_id),
  INDEX idx_bidang_id (bidang_id),
  INDEX idx_is_primary (is_primary),
  INDEX idx_deleted_at (deleted_at),
  
  -- Unique constraint: 1 user tidak boleh punya 2x bidang yang sama
  UNIQUE KEY unique_user_bidang (user_id, bidang_id, deleted_at)
  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci 
COMMENT='Mapping antara user dan bidang - Support multiple bidang per user';

-- ============================================================================
-- 2. CREATE UNIQUE INDEX untuk Primary Bidang
-- ============================================================================
-- Ensure hanya 1 primary bidang per user
CREATE UNIQUE INDEX unique_user_primary_bidang 
  ON user_bidangs(user_id) 
  WHERE is_primary = TRUE AND deleted_at IS NULL;

-- ============================================================================
-- 3. OPTIONAL: MIGRATE EXISTING DATA (jika ada admin dengan bidang_id)
-- ============================================================================
-- Uncomment section ini jika ada existing data di table users yang punya bidang_id
-- dan ingin di-migrate ke user_bidangs

-- /* Migration dari existing bidang_id di users table
-- INSERT INTO user_bidangs (user_id, bidang_id, is_primary, created_at, updated_at)
-- SELECT 
--   id,
--   bidang_id,
--   TRUE,  -- Mark as primary untuk existing users
--   NOW(),
--   NOW()
-- FROM users
-- WHERE bidang_id IS NOT NULL AND deleted_at IS NULL;
-- */

-- ============================================================================
-- 4. VERIFY MIGRATION
-- ============================================================================
-- Run these queries to verify the migration was successful:

-- Check table structure
-- DESCRIBE user_bidangs;

-- Count records
-- SELECT COUNT(*) FROM user_bidangs;

-- Check indexes
-- SHOW INDEXES FROM user_bidangs;

-- Check sample data
-- SELECT 
--   ub.id,
--   ub.user_id,
--   u.name as user_name,
--   ub.bidang_id,
--   b.nama as bidang_name,
--   ub.is_primary,
--   ub.created_at
-- FROM user_bidangs ub
-- LEFT JOIN users u ON u.id = ub.user_id
-- LEFT JOIN bidangs b ON b.id = ub.bidang_id
-- WHERE ub.deleted_at IS NULL
-- LIMIT 10;

-- ============================================================================
-- 5. USEFUL QUERIES
-- ============================================================================

-- Get all bidangs for a specific user (excluding soft deleted)
-- SELECT 
--   b.id,
--   b.nama,
--   ub.is_primary,
--   ub.created_at
-- FROM user_bidangs ub
-- JOIN bidangs b ON b.id = ub.bidang_id
-- WHERE ub.user_id = ? AND ub.deleted_at IS NULL
-- ORDER BY ub.is_primary DESC, ub.created_at ASC;

-- Get primary bidang for a user
-- SELECT 
--   b.*
-- FROM user_bidangs ub
-- JOIN bidangs b ON b.id = ub.bidang_id
-- WHERE ub.user_id = ? AND ub.is_primary = TRUE AND ub.deleted_at IS NULL
-- LIMIT 1;

-- Get all users assigned to a specific bidang
-- SELECT 
--   u.id,
--   u.name,
--   u.email,
--   ub.is_primary,
--   ub.created_at
-- FROM user_bidangs ub
-- JOIN users u ON u.id = ub.user_id
-- WHERE ub.bidang_id = ? AND ub.deleted_at IS NULL
-- ORDER BY ub.is_primary DESC, u.name ASC;

-- Count users per bidang
-- SELECT 
--   b.nama,
--   COUNT(DISTINCT ub.user_id) as total_users
-- FROM user_bidangs ub
-- JOIN bidangs b ON b.id = ub.bidang_id
-- WHERE ub.deleted_at IS NULL
-- GROUP BY ub.bidang_id, b.nama
-- ORDER BY total_users DESC;

-- ============================================================================
-- 6. ROLLBACK SCRIPT (jika diperlukan)
-- ============================================================================
-- DROP TABLE IF EXISTS user_bidangs;

-- ============================================================================
-- END OF MIGRATION SCRIPT
-- ============================================================================
