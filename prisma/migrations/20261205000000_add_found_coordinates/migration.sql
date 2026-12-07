-- Nullable: reports created before the map picker have no coordinates.
ALTER TABLE "found_report" ADD COLUMN "latitude" DOUBLE PRECISION,
ADD COLUMN "longitude" DOUBLE PRECISION;
