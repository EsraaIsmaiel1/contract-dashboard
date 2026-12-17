-- The old US-only codes were never applied to dates, so 'auto' (the device's timezone) keeps every user's display unchanged.
UPDATE "UserPreference" SET "timezone" = 'auto' WHERE "timezone" IN ('pst', 'mst', 'cst', 'est');
