# Database Schema & Entity Relationship

## MySQL Tables

### 1. `users`
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `name` (VARCHAR)
- `email` (VARCHAR, UNIQUE)
- `password` (VARCHAR, HASHED)
- `role` (VARCHAR)
- `created_at`, `updated_at`

### 2. `businesses`
- `id` (BIGINT, PK, AUTO_INCREMENT)
- `user_id` (BIGINT, FK -> users.id)
- `name` (VARCHAR)
- `category` (VARCHAR)
- `city` (VARCHAR)
- `address` (TEXT, NULLABLE)
- `phone` (VARCHAR, NULLABLE)
- `email` (VARCHAR, NULLABLE)
- `website_url` (VARCHAR, NULLABLE)
- `google_business_url` (VARCHAR, NULLABLE)
- `status` (VARCHAR: draft, researching, researched, generating, ready)
- `created_at`, `updated_at`, `deleted_at`

### 3. `business_social_links`
- `id` (BIGINT, PK)
- `business_id` (BIGINT, FK -> businesses.id)
- `platform` (VARCHAR)
- `url` (VARCHAR)
- `is_accessible` (BOOLEAN)

### 4. `uploaded_documents`
- `id` (BIGINT, PK)
- `business_id` (BIGINT, FK -> businesses.id)
- `original_filename` (VARCHAR)
- `stored_path` (VARCHAR)
- `mime_type` (VARCHAR)
- `file_size` (BIGINT)
- `extraction_status` (VARCHAR: pending, processing, completed, failed)

### 5. `extracted_documents`
- `id` (BIGINT, PK)
- `uploaded_document_id` (BIGINT, FK)
- `business_id` (BIGINT, FK)
- `raw_text` (LONGTEXT)
- `extracted_entities` (JSON: phones, emails, prices)
- `page_count` (INT)

### 6. `research_sources`
- `id` (BIGINT, PK)
- `business_id` (BIGINT, FK)
- `source_url` (VARCHAR, NULLABLE)
- `source_type` (VARCHAR)
- `title` (VARCHAR)
- `retrieved_content` (LONGTEXT)
- `verification_status` (VARCHAR: verified, unverified, restricted)
- `retrieved_at` (TIMESTAMP)

### 7. `fact_conflicts`
- `id` (BIGINT, PK)
- `business_id` (BIGINT, FK)
- `field_name` (VARCHAR)
- `value_a`, `source_a_description` (TEXT)
- `value_b`, `source_b_description` (TEXT)
- `resolution_status` (VARCHAR: pending, resolved)
- `resolved_value` (TEXT, NULLABLE)

### 8. `clarification_questions`
- `id` (BIGINT, PK)
- `business_id` (BIGINT, FK)
- `category` (VARCHAR)
- `question` (TEXT)
- `options` (JSON)
- `owner_answer` (TEXT, NULLABLE)
- `is_answered` (BOOLEAN)

### 9. `websites`
- `id` (BIGINT, PK)
- `business_id` (BIGINT, FK)
- `user_id` (BIGINT, FK)
- `theme_slug` (VARCHAR)
- `title` (VARCHAR)
- `slug` (VARCHAR, UNIQUE)
- `status` (VARCHAR: draft, published, archived)
- `navigation` (JSON)
- `seo_metadata` (JSON)
- `published_at` (TIMESTAMP, NULLABLE)

### 10. `website_sections`
- `id` (BIGINT, PK)
- `website_id` (BIGINT, FK)
- `section_id` (VARCHAR)
- `section_type` (VARCHAR: hero, about, services, contact, footer)
- `heading` (VARCHAR)
- `subheading` (VARCHAR)
- `content` (LONGTEXT)
- `cta` (JSON)
- `items` (JSON)
- `media` (JSON)
- `source_citations` (JSON)
- `order_index` (INT)
- `is_visible` (BOOLEAN)

### 11. `website_versions`
- `id` (BIGINT, PK)
- `website_id` (BIGINT, FK)
- `version_number` (INT)
- `change_summary` (VARCHAR)
- `snapshot_data` (JSON)
- `created_by` (BIGINT, FK)

### 12. `publishing_logs`
- `id` (BIGINT, PK)
- `website_id` (BIGINT, FK)
- `action` (VARCHAR: publish, unpublish)
- `public_url` (VARCHAR)
- `performed_by` (BIGINT, FK)
