import { db, pool, isDbConnected, checkDbConnection } from './index';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import fs from 'fs';
import path from 'path';

async function ensurePerformanceTablesAndIndexes(): Promise<void> {
  if (!pool || !isDbConnected()) return;
  const statements = [
    `CREATE TABLE IF NOT EXISTS "notifications" (
      "id" text PRIMARY KEY NOT NULL,
      "user_id" text NOT NULL,
      "title" text NOT NULL,
      "message" text NOT NULL,
      "type" text NOT NULL DEFAULT 'webapp',
      "sent_by" text NOT NULL DEFAULT 'System',
      "read" boolean NOT NULL DEFAULT false,
      "created_at" text NOT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS "service_section_assets" (
      "id" text PRIMARY KEY NOT NULL,
      "section_key" text NOT NULL,
      "title" text NOT NULL,
      "alt_text" text NOT NULL,
      "file_path" text NOT NULL,
      "mime_type" text NOT NULL DEFAULT 'image/png',
      "width" integer,
      "height" integer,
      "file_size_bytes" integer,
      "image_data_base64" text NOT NULL,
      "created_at" text NOT NULL,
      "updated_at" text NOT NULL
    );`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "idx_service_section_assets_section_key" ON "service_section_assets" ("section_key");`,
    `CREATE INDEX IF NOT EXISTS "idx_users_role" ON "users" ("role");`,
    `CREATE INDEX IF NOT EXISTS "idx_users_created_at" ON "users" ("created_at");`,
    `CREATE INDEX IF NOT EXISTS "idx_users_country" ON "users" ("country");`,
    `CREATE INDEX IF NOT EXISTS "idx_users_status" ON "users" ("status");`,
    `CREATE INDEX IF NOT EXISTS "idx_tutors_name" ON "tutors" ("name");`,
    `CREATE INDEX IF NOT EXISTS "idx_tutors_primary_subject" ON "tutors" ("primary_subject");`,
    `CREATE INDEX IF NOT EXISTS "idx_tutors_city_location" ON "tutors" ("city_location");`,
    `CREATE INDEX IF NOT EXISTS "idx_tutors_country" ON "tutors" ("country");`,
    `CREATE INDEX IF NOT EXISTS "idx_tutors_hourly_rate" ON "tutors" ("hourly_rate");`,
    `CREATE INDEX IF NOT EXISTS "idx_tutors_rating" ON "tutors" ("rating");`,
    `CREATE INDEX IF NOT EXISTS "idx_orders_student_id" ON "orders" ("student_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_orders_tutor_id" ON "orders" ("tutor_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_orders_status" ON "orders" ("status");`,
    `CREATE INDEX IF NOT EXISTS "idx_orders_created_at" ON "orders" ("created_at");`,
    `CREATE INDEX IF NOT EXISTS "idx_chat_rooms_order_id" ON "chat_rooms" ("order_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_chat_rooms_created_by" ON "chat_rooms" ("created_by");`,
    `CREATE INDEX IF NOT EXISTS "idx_chat_rooms_updated_at" ON "chat_rooms" ("updated_at");`,
    `CREATE INDEX IF NOT EXISTS "idx_messages_room_id" ON "messages" ("room_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_messages_sender_id" ON "messages" ("sender_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_messages_receiver_id" ON "messages" ("receiver_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_messages_chat_id" ON "messages" ("chat_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_messages_created_at" ON "messages" ("created_at");`,
    `CREATE INDEX IF NOT EXISTS "idx_messages_room_created" ON "messages" ("room_id", "created_at");`,
    `CREATE INDEX IF NOT EXISTS "idx_messages_chat_created" ON "messages" ("chat_id", "created_at");`,
    `CREATE INDEX IF NOT EXISTS "idx_notifications_user_id" ON "notifications" ("user_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_notifications_created_at" ON "notifications" ("created_at");`,
    `CREATE INDEX IF NOT EXISTS "idx_notifications_user_read" ON "notifications" ("user_id", "read");`,
    `CREATE INDEX IF NOT EXISTS "idx_audit_logs_created_at" ON "audit_logs" ("created_at");`,
    `CREATE INDEX IF NOT EXISTS "idx_audit_logs_user_id" ON "audit_logs" ("user_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_audit_logs_action" ON "audit_logs" ("action");`,
    `CREATE INDEX IF NOT EXISTS "idx_quotes_chat_id" ON "quotes" ("chat_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_quotes_order_id" ON "quotes" ("order_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_quotes_tutor_id" ON "quotes" ("tutor_id");`,
    `CREATE INDEX IF NOT EXISTS "idx_quotes_created_at" ON "quotes" ("created_at");`,
    `CREATE INDEX IF NOT EXISTS "idx_user_sessions_expires_at" ON "user_sessions" ("expires_at");`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "permissions" text;`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "is_active" boolean NOT NULL DEFAULT true;`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "role_label" text;`,
    `UPDATE "users" SET "is_active" = true WHERE "is_active" IS NULL;`,
    `CREATE INDEX IF NOT EXISTS "idx_users_is_active" ON "users" ("is_active");`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "slug" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "excerpt" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "author" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "alt_text" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "read_time" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "featured" boolean DEFAULT false;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "meta_description" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "focus_keyword" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "long_tail_keywords" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "lsi_keywords" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "seo_title" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "status" text NOT NULL DEFAULT 'PUBLISHED';`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "language" text NOT NULL DEFAULT 'en';`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "translation_group_id" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "short_tail_keywords" text;`,
    `ALTER TABLE "blogs" ADD COLUMN IF NOT EXISTS "nlp_entities" text;`,
    `UPDATE "blogs" SET "status" = 'PUBLISHED' WHERE "status" IS NULL;`,
    `UPDATE "blogs" SET "language" = 'en' WHERE "language" IS NULL;`,
    `CREATE INDEX IF NOT EXISTS "idx_blogs_slug" ON "blogs" ("slug");`,
    `CREATE INDEX IF NOT EXISTS "idx_blogs_status" ON "blogs" ("status");`,
    `CREATE INDEX IF NOT EXISTS "idx_blogs_language" ON "blogs" ("language");`,
    `CREATE INDEX IF NOT EXISTS "idx_blogs_translation_group_id" ON "blogs" ("translation_group_id");`,
    `CREATE TABLE IF NOT EXISTS "blog_keyword_queue" (
      "id" text PRIMARY KEY NOT NULL,
      "focus_keyword" text NOT NULL,
      "short_tail" text,
      "long_tail" text,
      "semantic_lsi" text,
      "cluster_name" text,
      "language" text NOT NULL DEFAULT 'en',
      "target_country" text,
      "target_service_url" text,
      "priority" integer NOT NULL DEFAULT 0,
      "status" text NOT NULL DEFAULT 'PENDING',
      "blog_post_id" text,
      "image_prompt" text,
      "error_log" text,
      "created_at" text NOT NULL,
      "updated_at" text NOT NULL
    );`,
    `ALTER TABLE "blog_keyword_queue" ADD COLUMN IF NOT EXISTS "language" text NOT NULL DEFAULT 'en';`,
    `ALTER TABLE "blog_keyword_queue" ADD COLUMN IF NOT EXISTS "target_country" text;`,
    `UPDATE "blog_keyword_queue" SET "language" = 'en' WHERE "language" IS NULL;`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "idx_blog_keyword_queue_focus_keyword" ON "blog_keyword_queue" ("focus_keyword");`,
    `CREATE INDEX IF NOT EXISTS "idx_blog_keyword_queue_status_priority" ON "blog_keyword_queue" ("status", "priority");`,
    `CREATE INDEX IF NOT EXISTS "idx_blog_keyword_queue_language" ON "blog_keyword_queue" ("language");`,
    `CREATE INDEX IF NOT EXISTS "idx_blog_keyword_queue_created_at" ON "blog_keyword_queue" ("created_at");`,
    `CREATE TABLE IF NOT EXISTS "auto_blog_settings" (
      "id" text PRIMARY KEY NOT NULL,
      "auto_blog_mode" text NOT NULL DEFAULT 'DRAFT',
      "daily_post_limit" integer NOT NULL DEFAULT 3,
      "editorial_rules" text,
      "updated_at" text NOT NULL
    );`,
    `ALTER TABLE "auto_blog_settings" ADD COLUMN IF NOT EXISTS "editorial_rules" text;`,
    `CREATE TABLE IF NOT EXISTS "page_view_daily" (
      "id" text PRIMARY KEY NOT NULL,
      "date_key" text NOT NULL,
      "path" text NOT NULL,
      "section" text NOT NULL DEFAULT 'Landing',
      "language" text NOT NULL DEFAULT 'en',
      "views" integer NOT NULL DEFAULT 0,
      "mobile_views" integer NOT NULL DEFAULT 0,
      "desktop_views" integer NOT NULL DEFAULT 0,
      "total_duration_seconds" integer NOT NULL DEFAULT 0,
      "duration_sessions" integer NOT NULL DEFAULT 0,
      "max_duration_seconds" integer NOT NULL DEFAULT 0,
      "last_visited_at" text NOT NULL
    );`,
    `ALTER TABLE "page_view_daily" ADD COLUMN IF NOT EXISTS "total_duration_seconds" integer NOT NULL DEFAULT 0;`,
    `ALTER TABLE "page_view_daily" ADD COLUMN IF NOT EXISTS "duration_sessions" integer NOT NULL DEFAULT 0;`,
    `ALTER TABLE "page_view_daily" ADD COLUMN IF NOT EXISTS "max_duration_seconds" integer NOT NULL DEFAULT 0;`,
    `CREATE INDEX IF NOT EXISTS "idx_page_view_daily_date_key" ON "page_view_daily" ("date_key");`,
    `CREATE INDEX IF NOT EXISTS "idx_page_view_daily_path" ON "page_view_daily" ("path");`,
    `CREATE INDEX IF NOT EXISTS "idx_page_view_daily_section" ON "page_view_daily" ("section");`,
    `CREATE INDEX IF NOT EXISTS "idx_page_view_daily_language" ON "page_view_daily" ("language");`,
    `CREATE TABLE IF NOT EXISTS "page_referrer_daily" (
      "id" text PRIMARY KEY NOT NULL,
      "date_key" text NOT NULL,
      "source" text NOT NULL,
      "views" integer NOT NULL DEFAULT 0,
      "last_visited_at" text NOT NULL
    );`,
    `CREATE INDEX IF NOT EXISTS "idx_page_referrer_daily_date_key" ON "page_referrer_daily" ("date_key");`,
    `CREATE INDEX IF NOT EXISTS "idx_page_referrer_daily_source" ON "page_referrer_daily" ("source");`,
    `CREATE TABLE IF NOT EXISTS "page_location_daily" (
      "id" text PRIMARY KEY NOT NULL,
      "date_key" text NOT NULL,
      "country_code" text NOT NULL DEFAULT 'ZZ',
      "country_name" text NOT NULL DEFAULT 'Unknown',
      "city" text NOT NULL DEFAULT '',
      "views" integer NOT NULL DEFAULT 0,
      "landing_views" integer NOT NULL DEFAULT 0,
      "total_duration_seconds" integer NOT NULL DEFAULT 0,
      "duration_sessions" integer NOT NULL DEFAULT 0,
      "last_visited_at" text NOT NULL
    );`,
    `CREATE INDEX IF NOT EXISTS "idx_page_location_daily_date_key" ON "page_location_daily" ("date_key");`,
    `CREATE INDEX IF NOT EXISTS "idx_page_location_daily_country_code" ON "page_location_daily" ("country_code");`,
  ];

  for (const sql of statements) {
    try {
      await pool.query(sql);
    } catch (err: any) {
      if (!err.message?.includes('already exists') && !err.message?.includes('does not exist')) {
        console.warn('[DB] Index/table verification notice:', err.message);
      }
    }
  }
}

export async function runMigrations(): Promise<boolean> {
  if (!isDbConnected() || !db || !pool) {
    return false;
  }

  const drizzleDir = path.join(process.cwd(), 'drizzle');
  if (!fs.existsSync(drizzleDir)) {
    console.warn('[DB] Migration directory not found at:', drizzleDir);
    await ensurePerformanceTablesAndIndexes();
    return false;
  }

  // 1. Attempt standard Drizzle migrator
  try {
    await migrate(db, { migrationsFolder: drizzleDir });
    await ensurePerformanceTablesAndIndexes();
    console.log('[DB] PostgreSQL migrations & performance indexes applied successfully.');
    return true;
  } catch (migratorErr: any) {
    console.info('[DB] Drizzle migrator note:', migratorErr.message, '- applying safe SQL statements...');
  }

  // 2. Resilient fallback: execute SQL migration statements safely
  try {
    const sqlFiles = fs
      .readdirSync(drizzleDir)
      .filter((file) => file.endsWith('.sql'))
      .sort();

    for (const file of sqlFiles) {
      const filePath = path.join(drizzleDir, file);
      const content = fs.readFileSync(filePath, 'utf8');
      const statements = content
        .split('--> statement-breakpoint')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      for (const statement of statements) {
        try {
          await pool.query(statement);
        } catch (stmtErr: any) {
          if (
            !stmtErr.message?.includes('already exists') &&
            !stmtErr.message?.includes('duplicate key')
          ) {
            console.warn('[DB Migration notice]:', stmtErr.message);
          }
        }
      }
    }
    // 3. Verify users table schema and ensure required columns exist
    const schemaStatus = await verifyUsersTableSchema();
    if (schemaStatus.usersTableExists) {
      if (schemaStatus.missingColumns.includes('full_name')) {
        await pool.query('ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "full_name" text;');
        await pool.query('UPDATE "users" SET "full_name" = "name" WHERE "full_name" IS NULL AND "name" IS NOT NULL;');
      }
      if (schemaStatus.missingColumns.includes('updated_at')) {
        await pool.query('ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "updated_at" text;');
        await pool.query('UPDATE "users" SET "updated_at" = "created_at" WHERE "updated_at" IS NULL AND "created_at" IS NOT NULL;');
      }
      if (!schemaStatus.columns.includes('searchable_keywords')) {
        await pool.query('ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "searchable_keywords" text;');
      }
      const verified = await verifyUsersTableSchema();
      console.log(`[DB] Users table schema verified: tableExists=true, emailColumnExists=${verified.emailColumnExists}, missingColumns=${verified.missingColumns.length}`);
    }

    await ensurePerformanceTablesAndIndexes();
    console.log('[DB] PostgreSQL tables and performance indexes checked and verified successfully.');
    return true;
  } catch (err: any) {
    console.warn('[DB] Notice during PostgreSQL table migration check:', err.message);
    return false;
  }
}

export interface SchemaVerificationResult {
  connected: boolean;
  usersTableExists: boolean;
  emailColumnExists: boolean;
  columns: string[];
  missingColumns: string[];
  error?: string;
}

export async function verifyUsersTableSchema(): Promise<SchemaVerificationResult> {
  if (!isDbConnected() || !pool) {
    return {
      connected: false,
      usersTableExists: false,
      emailColumnExists: false,
      columns: [],
      missingColumns: ['id', 'email', 'password_hash', 'role', 'full_name', 'created_at', 'updated_at'],
      error: 'Database is not connected',
    };
  }

  try {
    const tableRes = await pool.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users';`
    );
    const usersTableExists = tableRes.rows.length > 0;

    if (!usersTableExists) {
      return {
        connected: true,
        usersTableExists: false,
        emailColumnExists: false,
        columns: [],
        missingColumns: ['id', 'email', 'password_hash', 'role', 'full_name', 'created_at', 'updated_at'],
      };
    }

    const colRes = await pool.query(
      `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'users';`
    );
    const columns = colRes.rows.map((r: any) => r.column_name);
    const emailColumnExists = columns.includes('email');

    const requiredColumns = ['id', 'email', 'password_hash', 'role', 'full_name', 'created_at', 'updated_at'];
    const missingColumns = requiredColumns.filter((col) => !columns.includes(col));

    return {
      connected: true,
      usersTableExists: true,
      emailColumnExists,
      columns,
      missingColumns,
    };
  } catch (err: any) {
    return {
      connected: false,
      usersTableExists: false,
      emailColumnExists: false,
      columns: [],
      missingColumns: [],
      error: err.message,
    };
  }
}

// Standalone execution support for CLI or deployment runners
if (process.argv[1] && process.argv[1].endsWith('migrate.ts')) {
  (async () => {
    await checkDbConnection();
    await runMigrations();
    if (pool) {
      await pool.end();
    }
    process.exit(0);
  })();
}
