-- Daily Motivation controls (on/off and pinned message). Additive and safe to run on
-- every start, like the Email Studio file. No row means: shown, rotating automatically.
CREATE TABLE IF NOT EXISTS "motivation_settings" (
    "id" INTEGER NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "pinned_key" VARCHAR(60),
    "pinned_until" VARCHAR(10),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "motivation_settings_pkey" PRIMARY KEY ("id")
);
