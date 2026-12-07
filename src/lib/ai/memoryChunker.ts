import crypto from 'crypto';

export interface NormalizedMemoryRecord {
  sourceId: string;
  sourceType: 'chat_message' | 'issue_comment' | 'eod_report' | 'godseye_chat';
  workspaceId: string;
  channelId: string;
  channelLabel: string;
  departmentId: string | null;
  projectId: string | null;
  senderId: string | null;
  senderName: string;
  visibility: 'company' | 'team' | 'project' | 'private';
  content: string;
  createdAt: string; // exact original UTC ISO timestamp
}

export interface BuiltMemoryChunk {
  sourceType: NormalizedMemoryRecord['sourceType'];
  sourceIds: string[];
  senderIds: string[];
  channelId: string;
  departmentId: string | null;
  projectId: string | null;
  visibility: 'company' | 'team' | 'project' | 'private';
  chunkContent: string;
  chunkHash: string;
  timestampStart: string;
  timestampEnd: string;
}

const TRIVIAL_ACKS = new Set([
  'ok',
  'okay',
  'k',
  'kk',
  'yes',
  'no',
  'yep',
  'nope',
  'sure',
  'thanks',
  'thank you',
  'ty',
  'thx',
  'got it',
  'noted',
  'cool',
  'nice',
  'great',
  'done',
  'alright',
  'fine',
  'lol',
  'haha',
  '👍',
  '👌',
  '🙏',
  '✅',
]);

export function isMeaningfulMessage(text: string): boolean {
  const cleaned = (text || '')
    .trim()
    .toLowerCase()
    .replace(/[.!?,]+$/g, '');
  if (!cleaned) return false;
  if (TRIVIAL_ACKS.has(cleaned)) return false;
  if (cleaned.length < 4) return false;
  return true;
}

function formatMemoryLine(rec: NormalizedMemoryRecord): string {
  const utcIso = new Date(rec.createdAt).toISOString();
  return `[${utcIso}] [Author: ${rec.senderName}] [Channel: ${rec.channelLabel}]\n${rec.content.trim()}`;
}

/**
 * Deterministically groups chronologically sorted records into cost-optimized batches:
 * - 10-20 meaningful messages per batch (default max 15 records, ~3,400 chars / ~850 tokens)
 * - Short acknowledgements are preserved inside surrounding conversation context,
 *   but a batch composed ONLY of trivial acknowledgements is skipped from vector embedding.
 */
export function buildMemoryChunks(
  records: NormalizedMemoryRecord[],
  options?: {
    maxMessagesPerChunk?: number;
    maxCharsPerChunk?: number;
  }
): BuiltMemoryChunk[] {
  if (!records.length) return [];

  const maxMessages = options?.maxMessagesPerChunk ?? 15;
  const maxChars = options?.maxCharsPerChunk ?? 3400; // ~850 tokens

  const sorted = [...records].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const chunks: BuiltMemoryChunk[] = [];
  let bucket: NormalizedMemoryRecord[] = [];
  let bucketChars = 0;

  const flushBucket = () => {
    if (!bucket.length) return;
    // Skip creating a standalone vector if every message in the bucket is a meaningless acknowledgement
    const hasMeaningful = bucket.some((r) => isMeaningfulMessage(r.content));
    if (!hasMeaningful) {
      bucket = [];
      bucketChars = 0;
      return;
    }

    const lines = bucket.map(formatMemoryLine);
    const chunkContent = lines.join('\n\n');
    const chunkHash = crypto
      .createHash('sha256')
      .update(chunkContent)
      .digest('hex');

    const first = bucket[0];
    const last = bucket[bucket.length - 1];

    const senderIds = Array.from(
      new Set(bucket.map((r) => r.senderId).filter((id): id is string => Boolean(id)))
    );

    chunks.push({
      sourceType: first.sourceType,
      sourceIds: bucket.map((r) => r.sourceId),
      senderIds,
      channelId: first.channelId,
      departmentId: first.departmentId,
      projectId: first.projectId,
      visibility: first.visibility,
      chunkContent,
      chunkHash,
      timestampStart: new Date(first.createdAt).toISOString(),
      timestampEnd: new Date(last.createdAt).toISOString(),
    });

    bucket = [];
    bucketChars = 0;
  };

  for (const rec of sorted) {
    const line = formatMemoryLine(rec);
    const lineLen = line.length;

    if (
      bucket.length > 0 &&
      (bucket.length >= maxMessages || bucketChars + lineLen > maxChars)
    ) {
      flushBucket();
    }

    bucket.push(rec);
    bucketChars += lineLen + 2;
  }

  flushBucket();
  return chunks;
}
