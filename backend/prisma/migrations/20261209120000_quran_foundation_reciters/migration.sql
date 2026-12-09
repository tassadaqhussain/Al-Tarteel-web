-- AlterTable
ALTER TABLE "reciters" ADD COLUMN     "biography" TEXT,
ADD COLUMN     "country" VARCHAR(100),
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "last_synced_at" TIMESTAMP(3),
ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "person_key" VARCHAR(100),
ADD COLUMN     "portrait_url" VARCHAR(1000),
ADD COLUMN     "qf_chapter_reciter_id" INTEGER,
ADD COLUMN     "qf_reciter_id" INTEGER,
ADD COLUMN     "qirat" VARCHAR(100),
ADD COLUMN     "source" VARCHAR(30) NOT NULL DEFAULT 'legacy';

-- CreateTable
CREATE TABLE "recitation_resources" (
    "id" SERIAL NOT NULL,
    "type" VARCHAR(10) NOT NULL,
    "qf_id" INTEGER NOT NULL,
    "reciter_id" INTEGER,
    "reciter_name" VARCHAR(255) NOT NULL,
    "style" VARCHAR(100),
    "qirat" VARCHAR(100),
    "translated_name" VARCHAR(255),
    "info" TEXT,
    "is_beta" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "audio_count" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "last_synced_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recitation_resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recitation_chapter_audio" (
    "id" SERIAL NOT NULL,
    "resource_id" INTEGER NOT NULL,
    "reciter_id" INTEGER,
    "chapter_number" INTEGER NOT NULL,
    "audio_url" VARCHAR(1000) NOT NULL,
    "file_size" DOUBLE PRECISION,
    "format" VARCHAR(20),
    "duration_ms" INTEGER,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recitation_chapter_audio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recitation_ayah_audio" (
    "id" SERIAL NOT NULL,
    "resource_id" INTEGER NOT NULL,
    "verse_key" VARCHAR(12) NOT NULL,
    "surah_number" INTEGER NOT NULL,
    "ayah_number" INTEGER NOT NULL,
    "audio_url" VARCHAR(1000) NOT NULL,
    "segments" JSONB,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recitation_ayah_audio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reciter_sync_logs" (
    "id" SERIAL NOT NULL,
    "mode" VARCHAR(30) NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "dry_run" BOOLEAN NOT NULL DEFAULT false,
    "triggered_by" VARCHAR(100) NOT NULL DEFAULT 'scheduler',
    "target_id" INTEGER,
    "counters" JSONB,
    "errors" JSONB,
    "message" TEXT,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finished_at" TIMESTAMP(3),

    CONSTRAINT "reciter_sync_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "recitation_resources_reciter_id_idx" ON "recitation_resources"("reciter_id");

-- CreateIndex
CREATE INDEX "recitation_resources_type_is_active_idx" ON "recitation_resources"("type", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "recitation_resources_type_qf_id_key" ON "recitation_resources"("type", "qf_id");

-- CreateIndex
CREATE INDEX "recitation_chapter_audio_reciter_id_chapter_number_idx" ON "recitation_chapter_audio"("reciter_id", "chapter_number");

-- CreateIndex
CREATE INDEX "recitation_chapter_audio_chapter_number_idx" ON "recitation_chapter_audio"("chapter_number");

-- CreateIndex
CREATE UNIQUE INDEX "recitation_chapter_audio_resource_id_chapter_number_key" ON "recitation_chapter_audio"("resource_id", "chapter_number");

-- CreateIndex
CREATE INDEX "recitation_ayah_audio_surah_number_ayah_number_idx" ON "recitation_ayah_audio"("surah_number", "ayah_number");

-- CreateIndex
CREATE UNIQUE INDEX "recitation_ayah_audio_resource_id_verse_key_key" ON "recitation_ayah_audio"("resource_id", "verse_key");

-- CreateIndex
CREATE INDEX "reciter_sync_logs_started_at_idx" ON "reciter_sync_logs"("started_at");

-- CreateIndex
CREATE INDEX "reciter_sync_logs_status_idx" ON "reciter_sync_logs"("status");

-- CreateIndex
CREATE UNIQUE INDEX "reciters_qf_chapter_reciter_id_key" ON "reciters"("qf_chapter_reciter_id");

-- CreateIndex
CREATE INDEX "reciters_is_active_sort_order_idx" ON "reciters"("is_active", "sort_order");

-- CreateIndex
CREATE INDEX "reciters_person_key_idx" ON "reciters"("person_key");

-- AddForeignKey
ALTER TABLE "recitation_resources" ADD CONSTRAINT "recitation_resources_reciter_id_fkey" FOREIGN KEY ("reciter_id") REFERENCES "reciters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recitation_chapter_audio" ADD CONSTRAINT "recitation_chapter_audio_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "recitation_resources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recitation_chapter_audio" ADD CONSTRAINT "recitation_chapter_audio_reciter_id_fkey" FOREIGN KEY ("reciter_id") REFERENCES "reciters"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recitation_ayah_audio" ADD CONSTRAINT "recitation_ayah_audio_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "recitation_resources"("id") ON DELETE CASCADE ON UPDATE CASCADE;

