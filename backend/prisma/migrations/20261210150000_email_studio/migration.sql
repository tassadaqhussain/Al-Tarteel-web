-- Email Studio. Additive and safe to run on every start: the container applies this
-- file directly because "prisma db push" can be refused (raw-SQL pgvector column).
-- AlterTable
ALTER TABLE IF EXISTS "mail_settings" ADD COLUMN IF NOT EXISTS "provider" VARCHAR(30) NOT NULL DEFAULT 'custom';

-- AlterTable
ALTER TABLE IF EXISTS "mail_templates" ADD COLUMN IF NOT EXISTS "category" VARCHAR(40) NOT NULL DEFAULT 'custom',
ADD COLUMN IF NOT EXISTS "design" JSONB,
ADD COLUMN IF NOT EXISTS "language" VARCHAR(10) NOT NULL DEFAULT 'en',
ADD COLUMN IF NOT EXISTS "preheader" VARCHAR(200);

-- CreateTable
CREATE TABLE IF NOT EXISTS "email_studio_settings" (
    "id" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "email_studio_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "email_campaigns" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "subject" VARCHAR(200) NOT NULL DEFAULT '',
    "preheader" VARCHAR(200) NOT NULL DEFAULT '',
    "category" VARCHAR(40) NOT NULL DEFAULT 'newsletter',
    "language" VARCHAR(10) NOT NULL DEFAULT 'en',
    "sender_name" VARCHAR(120) NOT NULL DEFAULT '',
    "sender_email" VARCHAR(254) NOT NULL DEFAULT '',
    "reply_to" VARCHAR(254) NOT NULL DEFAULT '',
    "template_id" INTEGER,
    "design" JSONB NOT NULL,
    "audience" JSONB NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
    "scheduled_at" TIMESTAMP(3),
    "timezone" VARCHAR(64),
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "branding" JSONB,
    "recipient_count" INTEGER NOT NULL DEFAULT 0,
    "source_campaign_id" INTEGER,
    "created_by" VARCHAR(254),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "email_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "email_messages" (
    "id" SERIAL NOT NULL,
    "campaign_id" INTEGER,
    "automation_id" INTEGER,
    "user_id" INTEGER,
    "email" VARCHAR(254) NOT NULL,
    "kind" VARCHAR(20) NOT NULL,
    "subject" VARCHAR(300) NOT NULL,
    "payload" JSONB NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'queued',
    "provider" VARCHAR(30),
    "provider_id" VARCHAR(255),
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_error" VARCHAR(500),
    "next_attempt_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "locked_at" TIMESTAMP(3),
    "sent_at" TIMESTAMP(3),
    "delivered_at" TIMESTAMP(3),
    "opened_at" TIMESTAMP(3),
    "clicked_at" TIMESTAMP(3),
    "unsubscribed_at" TIMESTAMP(3),
    "dedupe_key" VARCHAR(320),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "email_suppressions" (
    "id" SERIAL NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "reason" VARCHAR(20) NOT NULL,
    "source" VARCHAR(120),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_suppressions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "email_preferences" (
    "id" SERIAL NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "marketing_consent" BOOLEAN NOT NULL DEFAULT false,
    "consent_source" VARCHAR(200),
    "consent_at" TIMESTAMP(3),
    "language" VARCHAR(10),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "email_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "email_segments" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "filters" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_segments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "email_import_lists" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "consent_note" VARCHAR(300) NOT NULL,
    "authorized_by" VARCHAR(254) NOT NULL,
    "contacts" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_import_lists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "email_automations" (
    "id" SERIAL NOT NULL,
    "key" VARCHAR(40) NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "enabled_at" TIMESTAMP(3),
    "template_id" INTEGER,
    "delay_hours" INTEGER NOT NULL DEFAULT 0,
    "frequency_days" INTEGER NOT NULL DEFAULT 7,
    "conditions" JSONB NOT NULL,
    "schedule" JSONB NOT NULL,
    "last_run_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "email_automations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "email_automation_runs" (
    "id" SERIAL NOT NULL,
    "automation_id" INTEGER NOT NULL,
    "matched" INTEGER NOT NULL DEFAULT 0,
    "queued" INTEGER NOT NULL DEFAULT 0,
    "skipped" INTEGER NOT NULL DEFAULT 0,
    "error" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_automation_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "email_audit_logs" (
    "id" SERIAL NOT NULL,
    "actor" VARCHAR(254) NOT NULL,
    "action" VARCHAR(60) NOT NULL,
    "target" VARCHAR(200),
    "detail" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "email_campaigns_status_scheduled_at_idx" ON "email_campaigns"("status", "scheduled_at");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "email_campaigns_created_at_idx" ON "email_campaigns"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "email_messages_dedupe_key_key" ON "email_messages"("dedupe_key");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "email_messages_status_next_attempt_at_idx" ON "email_messages"("status", "next_attempt_at");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "email_messages_campaign_id_status_idx" ON "email_messages"("campaign_id", "status");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "email_messages_automation_id_email_idx" ON "email_messages"("automation_id", "email");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "email_messages_email_idx" ON "email_messages"("email");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "email_messages_created_at_idx" ON "email_messages"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "email_suppressions_email_key" ON "email_suppressions"("email");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "email_preferences_email_key" ON "email_preferences"("email");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "email_automations_key_key" ON "email_automations"("key");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "email_automation_runs_automation_id_created_at_idx" ON "email_automation_runs"("automation_id", "created_at");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "email_audit_logs_created_at_idx" ON "email_audit_logs"("created_at");

