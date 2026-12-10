import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { eq } from 'drizzle-orm';
import { db, isDbConnected } from '../db/index';
import { serviceSectionAssets } from '../db/schema';
import { memoryStore, ServiceSectionAssetRecord } from '../db/memoryStore';
import {
  SERVICE_SECTION_MEDIA_CATALOG,
  SERVICE_SECTION_MEDIA_BY_KEY,
  ServiceSectionAssetKey,
} from '../data/serviceSectionMedia';

const binaryCache = new Map<string, { buffer: Buffer; mimeType: string; etag: string }>();

function resolvePublicAssetDiskPath(filePath: string): string {
  const rel = filePath.replace(/^\/+/, '');
  return path.join(process.cwd(), 'public', rel);
}

export async function seedServiceSectionAssetsToDb(): Promise<void> {
  const now = new Date().toISOString();

  for (const item of SERVICE_SECTION_MEDIA_CATALOG) {
    const diskPath = resolvePublicAssetDiskPath(item.filePath);
    let base64Payload = '';
    let fileSizeBytes = 0;

    try {
      if (fs.existsSync(diskPath)) {
        const buffer = fs.readFileSync(diskPath);
        fileSizeBytes = buffer.length;
        base64Payload = buffer.toString('base64');
        const etag = `"${crypto.createHash('sha1').update(buffer).digest('hex')}"`;
        binaryCache.set(item.sectionKey, {
          buffer,
          mimeType: item.mimeType,
          etag,
        });
      }
    } catch (err: any) {
      console.warn(`[ServiceAssets] Could not read PNG at ${diskPath}:`, err?.message || err);
    }

    if (!base64Payload) continue;

    const record: ServiceSectionAssetRecord = {
      id: item.id,
      sectionKey: item.sectionKey,
      title: item.title,
      altText: item.altText,
      filePath: item.filePath,
      mimeType: item.mimeType,
      width: item.width,
      height: item.height,
      fileSizeBytes,
      imageDataBase64: base64Payload,
      createdAt: now,
      updatedAt: now,
    };

    memoryStore.upsertServiceSectionAsset(record);

    if (isDbConnected() && db) {
      try {
        await db
          .insert(serviceSectionAssets)
          .values({
            id: record.id,
            sectionKey: record.sectionKey,
            title: record.title,
            altText: record.altText,
            filePath: record.filePath,
            mimeType: record.mimeType,
            width: record.width,
            height: record.height,
            fileSizeBytes: record.fileSizeBytes,
            imageDataBase64: record.imageDataBase64,
            createdAt: record.createdAt,
            updatedAt: record.updatedAt,
          })
          .onConflictDoUpdate({
            target: serviceSectionAssets.sectionKey,
            set: {
              title: record.title,
              altText: record.altText,
              filePath: record.filePath,
              mimeType: record.mimeType,
              width: record.width,
              height: record.height,
              fileSizeBytes: record.fileSizeBytes,
              imageDataBase64: record.imageDataBase64,
              updatedAt: record.updatedAt,
            },
          });
      } catch (dbErr: any) {
        console.warn(
          `[ServiceAssets] Notice upserting "${record.sectionKey}" into PostgreSQL:`,
          dbErr?.message || dbErr
        );
      }
    }
  }
}

export interface ServiceSectionAssetPublicDto {
  id: string;
  sectionKey: string;
  title: string;
  altText: string;
  filePath: string;
  dbImageUrl: string;
  mimeType: string;
  width: number | null;
  height: number | null;
  fileSizeBytes: number | null;
  storedInDb: boolean;
  updatedAt: string;
}

export async function listServiceSectionAssets(): Promise<ServiceSectionAssetPublicDto[]> {
  if (isDbConnected() && db) {
    try {
      const rows = await db
        .select({
          id: serviceSectionAssets.id,
          sectionKey: serviceSectionAssets.sectionKey,
          title: serviceSectionAssets.title,
          altText: serviceSectionAssets.altText,
          filePath: serviceSectionAssets.filePath,
          mimeType: serviceSectionAssets.mimeType,
          width: serviceSectionAssets.width,
          height: serviceSectionAssets.height,
          fileSizeBytes: serviceSectionAssets.fileSizeBytes,
          updatedAt: serviceSectionAssets.updatedAt,
        })
        .from(serviceSectionAssets);

      if (rows.length > 0) {
        return rows.map((row) => ({
          id: row.id,
          sectionKey: row.sectionKey,
          title: row.title,
          altText: row.altText,
          filePath: row.filePath,
          dbImageUrl: `/api/service-assets/${encodeURIComponent(row.sectionKey)}/image`,
          mimeType: row.mimeType,
          width: row.width ?? null,
          height: row.height ?? null,
          fileSizeBytes: row.fileSizeBytes ?? null,
          storedInDb: true,
          updatedAt: row.updatedAt,
        }));
      }
    } catch (err: any) {
      console.warn('[ServiceAssets] DB list fallback to memoryStore:', err?.message || err);
    }
  }

  let records = memoryStore.getServiceSectionAssets();
  if (records.length === 0) {
    await seedServiceSectionAssetsToDb();
    records = memoryStore.getServiceSectionAssets();
  }

  return records.map((row) => ({
    id: row.id,
    sectionKey: row.sectionKey,
    title: row.title,
    altText: row.altText,
    filePath: row.filePath,
    dbImageUrl: `/api/service-assets/${encodeURIComponent(row.sectionKey)}/image`,
    mimeType: row.mimeType,
    width: row.width ?? null,
    height: row.height ?? null,
    fileSizeBytes: row.fileSizeBytes ?? null,
    storedInDb: isDbConnected(),
    updatedAt: row.updatedAt,
  }));
}

export async function getServiceSectionAssetBinary(
  rawSectionKey: string
): Promise<{ buffer: Buffer; mimeType: string; etag: string } | null> {
  const sectionKey = String(rawSectionKey || '').trim().toLowerCase();
  if (!sectionKey || !/^[a-z0-9_-]{1,64}$/.test(sectionKey)) {
    return null;
  }

  const cached = binaryCache.get(sectionKey);
  if (cached) {
    return cached;
  }

  // 1. Try PostgreSQL first
  if (isDbConnected() && db) {
    try {
      const [row] = await db
        .select({
          mimeType: serviceSectionAssets.mimeType,
          imageDataBase64: serviceSectionAssets.imageDataBase64,
        })
        .from(serviceSectionAssets)
        .where(eq(serviceSectionAssets.sectionKey, sectionKey))
        .limit(1);

      if (row?.imageDataBase64) {
        const buffer = Buffer.from(row.imageDataBase64, 'base64');
        const entry = {
          buffer,
          mimeType: row.mimeType || 'image/png',
          etag: `"${crypto.createHash('sha1').update(buffer).digest('hex')}"`,
        };
        binaryCache.set(sectionKey, entry);
        return entry;
      }
    } catch (err: any) {
      console.warn(`[ServiceAssets] DB image read fallback for "${sectionKey}":`, err?.message || err);
    }
  }

  // 2. Try memoryStore
  const mem = memoryStore.getServiceSectionAssetByKey(sectionKey);
  if (mem?.imageDataBase64) {
    const buffer = Buffer.from(mem.imageDataBase64, 'base64');
    const entry = {
      buffer,
      mimeType: mem.mimeType || 'image/png',
      etag: `"${crypto.createHash('sha1').update(buffer).digest('hex')}"`,
    };
    binaryCache.set(sectionKey, entry);
    return entry;
  }

  // 3. Fallback directly to disk asset if valid canonical key
  const catalogEntry = SERVICE_SECTION_MEDIA_BY_KEY[sectionKey as ServiceSectionAssetKey];
  if (catalogEntry) {
    const diskPath = resolvePublicAssetDiskPath(catalogEntry.filePath);
    if (fs.existsSync(diskPath)) {
      const buffer = fs.readFileSync(diskPath);
      const entry = {
        buffer,
        mimeType: catalogEntry.mimeType,
        etag: `"${crypto.createHash('sha1').update(buffer).digest('hex')}"`,
      };
      binaryCache.set(sectionKey, entry);
      return entry;
    }
  }

  return null;
}
