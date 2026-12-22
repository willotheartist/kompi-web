-- Course covers: a preset name or an uploaded image. Adds one optional column.
ALTER TABLE "Course" ADD COLUMN IF NOT EXISTS "cover" TEXT;
