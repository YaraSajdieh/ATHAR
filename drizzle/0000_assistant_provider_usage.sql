CREATE TABLE IF NOT EXISTS athar_provider_usage (
  id TEXT PRIMARY KEY,
  model TEXT NOT NULL,
  started_ms INTEGER NOT NULL,
  provider_day TEXT NOT NULL,
  tokens INTEGER NOT NULL,
  lease_until_ms INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS athar_provider_model_time ON athar_provider_usage(model, started_ms);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS athar_provider_model_day ON athar_provider_usage(model, provider_day);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS athar_provider_cooldown (
  model TEXT PRIMARY KEY,
  until_ms INTEGER NOT NULL
);
