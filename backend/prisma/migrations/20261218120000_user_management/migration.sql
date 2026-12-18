-- User management: roles, account status, verification, activity tracking, soft delete, audit log.
-- Additive and backwards compatible: every new column is nullable or has a default.

CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER', 'SUPPORT_AGENT', 'ANALYST', 'USER');
CREATE TYPE "UserStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'BLOCKED');

ALTER TABLE "users"
  ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'USER',
  ADD COLUMN "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN "status_reason" VARCHAR(500),
  ADD COLUMN "status_changed_at" TIMESTAMP(3),
  ADD COLUMN "email_verified_at" TIMESTAMP(3),
  ADD COLUMN "preferred_language" VARCHAR(10),
  ADD COLUMN "last_active_at" TIMESTAMP(3),
  ADD COLUMN "deleted_at" TIMESTAMP(3);

-- Existing admins keep working: they are also recorded as SUPER_ADMIN.
UPDATE "users" SET "role" = 'SUPER_ADMIN' WHERE "is_admin" = true;

-- Backfill last activity from real signals already stored (sessions and reading events).
UPDATE "users" u SET "last_active_at" = s.last_seen
FROM (
  SELECT user_id, MAX(ts) AS last_seen FROM (
    SELECT user_id, created_at AS ts FROM "refresh_tokens"
    UNION ALL
    SELECT user_id, read_at AS ts FROM "reading_history"
  ) e GROUP BY user_id
) s
WHERE s.user_id = u.id;

CREATE INDEX "users_status_idx" ON "users"("status");
CREATE INDEX "users_role_idx" ON "users"("role");
CREATE INDEX "users_created_at_idx" ON "users"("created_at" DESC);
CREATE INDEX "users_last_active_at_idx" ON "users"("last_active_at" DESC);
CREATE INDEX "users_deleted_at_idx" ON "users"("deleted_at");

CREATE TABLE "admin_audit_logs" (
    "id" SERIAL NOT NULL,
    "actor_id" INTEGER,
    "actor_email" VARCHAR(255),
    "action" VARCHAR(60) NOT NULL,
    "target_user_id" INTEGER,
    "reason" VARCHAR(500),
    "detail" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "admin_audit_logs_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "admin_audit_logs_target_user_id_created_at_idx" ON "admin_audit_logs"("target_user_id", "created_at" DESC);
CREATE INDEX "admin_audit_logs_actor_id_idx" ON "admin_audit_logs"("actor_id");
CREATE INDEX "admin_audit_logs_created_at_idx" ON "admin_audit_logs"("created_at" DESC);
