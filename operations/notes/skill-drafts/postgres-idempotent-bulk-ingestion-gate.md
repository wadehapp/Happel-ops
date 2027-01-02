---
name: "Postgres Idempotent Bulk Ingestion Gate"
description: "Use before loading any CSV, export, or API dump into Postgres (county records, POS exports, lead lists) to stage raw rows with COPY, quarantine bad rows, upsert on natural keys, and verify row counts so reruns never duplicate or silently drop data."
status: DRAFT (written by Builder weekly self-improvement routine 2027-01-01; not installed as a skill; needs 3-case test before install)
---
# Postgres Idempotent Bulk Ingestion Gate

## 1. Layers (never load straight into the app table)
- raw_<source>: all columns as text, plus source_file, source_row_number, ingested_at, run_id. Load with COPY, never row-by-row INSERT (Postgres docs 14.4.2: COPY is optimized for large loads and is a single command).
- stg_<source>: typed and cleaned. Money as integer cents or numeric, IDs as text, dates parsed explicitly.
- quarantine_<source>: raw row + reason text + run_id for every row that fails typing or validation.
- ingest_runs: run_id, source, file hash (sha256), started_at, finished_at, rows_read, rows_staged, rows_quarantined, rows_inserted, rows_updated, status.

## 2. Load raw with COPY
- Prefer loading raw as all-text so nothing is lost. If typing at COPY time, set ON_ERROR ignore (or set_null) with REJECT_LIMIT and LOG_VERBOSITY verbose (Postgres 17+/18; text or csv format only). Default ON_ERROR is stop. REJECT_LIMIT makes COPY fail when too many rows are bad, so a broken file never half-loads quietly.
- Skip the whole run if the file hash already exists in ingest_runs with status ok.

## 3. Upsert on a natural key
- Define a UNIQUE constraint on the natural key (for example parcel_id + sale_date + doc_number). ON CONFLICT needs a matching unique index or constraint.
- Deduplicate staging first (DISTINCT ON natural key ORDER BY freshest) because one INSERT ... ON CONFLICT DO UPDATE cannot touch the same target row twice.
- INSERT ... ON CONFLICT (key) DO UPDATE SET col = EXCLUDED.col WHERE target.row_hash IS DISTINCT FROM EXCLUDED.row_hash, so unchanged rows are not rewritten.
- Count inserts vs updates with RETURNING (xmax = 0 AS inserted, or RETURNING old.* / new.* on Postgres 18).
- Use MERGE only when you also need deletes for rows missing from a full snapshot (WHEN NOT MATCHED BY SOURCE, Postgres 17+). MERGE is not the concurrency-safe upsert; use ON CONFLICT when concurrent writers exist (Postgres MERGE docs).

## 4. Big first loads
- Wrap in one transaction. For initial fills, create secondary indexes and foreign keys after the load, raise maintenance_work_mem for index builds, then run ANALYZE (Postgres docs 14.4).

## 5. Verify before calling it done
- rows_read = rows_staged + rows_quarantined (exact).
- Rerun the same file: rows_inserted = 0 and rows_updated = 0.
- Spot check 5 random source rows against the target, including money in cents.
- Record the run in ingest_runs and report counts, not adjectives.

## Sources
- https://www.postgresql.org/docs/current/sql-copy.html (ON_ERROR, REJECT_LIMIT, LOG_VERBOSITY)
- https://www.postgresql.org/docs/current/sql-insert.html (ON CONFLICT, EXCLUDED, RETURNING old/new)
- https://www.postgresql.org/docs/current/sql-merge.html (WHEN NOT MATCHED BY SOURCE, concurrency note)
- https://www.postgresql.org/docs/current/populate.html (bulk load guidance)
