-- CreateTable
CREATE TABLE "email_login_codes" (
    "id" SERIAL NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "code_hash" VARCHAR(128) NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "consumed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ip" VARCHAR(64),

    CONSTRAINT "email_login_codes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "email_login_codes_email_created_at_idx" ON "email_login_codes"("email", "created_at");

-- CreateIndex
CREATE INDEX "email_login_codes_expires_at_idx" ON "email_login_codes"("expires_at");
