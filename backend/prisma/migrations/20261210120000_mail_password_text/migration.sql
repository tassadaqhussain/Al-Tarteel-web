-- Encrypted SMTP passwords are longer than the old VARCHAR(500).
ALTER TABLE "mail_settings" ALTER COLUMN "password" TYPE TEXT;
