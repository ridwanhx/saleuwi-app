-- CreateTable
CREATE TABLE "rt_settings" (
    "rt_id" UUID NOT NULL,
    "kunci" VARCHAR(60) NOT NULL,
    "nilai" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "rt_settings_pkey" PRIMARY KEY ("rt_id","kunci")
);

-- AddForeignKey
ALTER TABLE "rt_settings" ADD CONSTRAINT "rt_settings_rt_id_fkey" FOREIGN KEY ("rt_id") REFERENCES "rt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
