-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Add Organisation table for multi-tenancy
CREATE TABLE IF NOT EXISTS "Organisation" (
  "id"        TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "name"      TEXT NOT NULL,
  "slug"      TEXT NOT NULL UNIQUE,
  "plan"      TEXT NOT NULL DEFAULT 'starter',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Add orgId to User
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "orgId" TEXT REFERENCES "Organisation"("id") ON DELETE SET NULL;

-- Add orgId to BidSource and Opportunity for tenant scoping
ALTER TABLE "BidSource" ADD COLUMN IF NOT EXISTS "orgId" TEXT REFERENCES "Organisation"("id") ON DELETE CASCADE;
ALTER TABLE "Opportunity" ADD COLUMN IF NOT EXISTS "orgId" TEXT REFERENCES "Organisation"("id") ON DELETE CASCADE;

-- Add embedding column to MatchResult (1536-dim for text-embedding-3-small; adjust if using another model)
ALTER TABLE "MatchResult" ADD COLUMN IF NOT EXISTS "embedding" vector(1536);

-- IVFFlat index for approximate nearest neighbour search
-- Lists = sqrt(expected_rows), tune per dataset size
CREATE INDEX IF NOT EXISTS "matchresult_embedding_idx"
  ON "MatchResult" USING ivfflat ("embedding" vector_cosine_ops) WITH (lists = 50);

-- Expand Role enum
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'BID_MANAGER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'EDITOR';

-- Indexes for tenant-scoped queries
CREATE INDEX IF NOT EXISTS "bidsource_orgid_idx" ON "BidSource"("orgId");
CREATE INDEX IF NOT EXISTS "opportunity_orgid_idx" ON "Opportunity"("orgId");
CREATE INDEX IF NOT EXISTS "user_orgid_idx" ON "User"("orgId");
