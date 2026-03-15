BEGIN;

ALTER TABLE sponsors
  ADD COLUMN IF NOT EXISTS industry TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS website TEXT,
  ADD COLUMN IF NOT EXISTS contact_email TEXT,
  ADD COLUMN IF NOT EXISTS phone_number TEXT,
  ADD COLUMN IF NOT EXISTS logo_url TEXT;

CREATE TABLE IF NOT EXISTS sponsor_interests (
  id SERIAL PRIMARY KEY,
  sponsor_id INTEGER NOT NULL REFERENCES sponsors(id) ON DELETE CASCADE,
  interest TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sponsor_interests_sponsor_id ON sponsor_interests(sponsor_id);
CREATE UNIQUE INDEX IF NOT EXISTS ux_sponsor_interests_sponsor_interest ON sponsor_interests(sponsor_id, interest);

-- Backfill contact email from users table where missing.
UPDATE sponsors s
SET contact_email = u.email
FROM users u
WHERE s.user_id = u.id
  AND (s.contact_email IS NULL OR btrim(s.contact_email) = '');

-- Backfill sponsor profile text fields from latest sponsor approval request if available.
WITH latest_sponsor_request AS (
  SELECT DISTINCT ON (ar.user_id)
    ar.user_id,
    ar.company_website,
    ar.vision_mission,
    ar.interests
  FROM approval_requests ar
  WHERE ar.requested_role = 'sponsor'
  ORDER BY ar.user_id, ar.created_at DESC
)
UPDATE sponsors s
SET website = COALESCE(NULLIF(s.website, ''), NULLIF(lsr.company_website, '')),
    description = COALESCE(NULLIF(s.description, ''), NULLIF(lsr.vision_mission, '')),
    preferred_categories = COALESCE(
      s.preferred_categories,
      CASE
        WHEN jsonb_typeof(lsr.interests) = 'array' THEN lsr.interests
        ELSE NULL
      END
    )
FROM latest_sponsor_request lsr
WHERE s.user_id = lsr.user_id;

-- Backfill normalized sponsor_interests from sponsors.preferred_categories JSON array.
INSERT INTO sponsor_interests (sponsor_id, interest)
SELECT
  s.id,
  btrim(elem.value)
FROM sponsors s
CROSS JOIN LATERAL jsonb_array_elements_text(
  CASE
    WHEN jsonb_typeof(s.preferred_categories) = 'array' THEN s.preferred_categories
    ELSE '[]'::jsonb
  END
) AS elem(value)
WHERE btrim(elem.value) <> ''
ON CONFLICT (sponsor_id, interest) DO NOTHING;

COMMIT;
