-- E-mails and domains are now always stored in lowercase.
-- Rows that differ only in letter case must be merged or removed by hand first,
-- because only you know which one is the right one. Nothing changes until then.
-- After fixing them: prisma migrate resolve --rolled-back 20261230120100_lowercase_emails_and_domains
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "users" GROUP BY lower("email") HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'There are users whose e-mails differ only in letter case. Fix them, then see the top of this migration file.';
  END IF;

  IF EXISTS (SELECT 1 FROM "invites" GROUP BY "organization_id", lower("email") HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'There are invites of the same organization whose e-mails differ only in letter case. Fix them, then see the top of this migration file.';
  END IF;

  IF EXISTS (SELECT 1 FROM "organizations" WHERE "domain" IS NOT NULL GROUP BY lower("domain") HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'There are organizations whose domains differ only in letter case. Fix them, then see the top of this migration file.';
  END IF;
END $$;

UPDATE "users" SET "email" = lower("email") WHERE "email" <> lower("email");
UPDATE "invites" SET "email" = lower("email") WHERE "email" <> lower("email");
UPDATE "organizations" SET "domain" = lower("domain") WHERE "domain" <> lower("domain");
UPDATE "tokens" SET "payload" = lower("payload") WHERE "type" = 'EMAIL_CHANGE_VALIDATION';
