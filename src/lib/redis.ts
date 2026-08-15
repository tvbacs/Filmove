import { Redis } from '@upstash/redis';

// Cấu hình Upstash Redis qua biến môi trường
const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

// Kiểm tra xem Upstash Redis đã được thiết lập hay chưa
const isRedisConfigured = Boolean(redisUrl && redisToken && !redisUrl.includes('placeholder'));

export const redis: Redis | null = isRedisConfigured
  ? new Redis({
      url: redisUrl!,
      token: redisToken!,
    })
  : null;

// Smart In-Memory Fallback Cache khi chưa có Upstash Redis ENV (hoạt động local cực nhanh)
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<any>>();

// Dọn dẹp cache hết hạn định kỳ
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of memoryCache.entries()) {
      if (entry.expiresAt < now) {
        memoryCache.delete(key);
      }
    }
  }, 60000);
}

/**
 * Lấy dữ liệu từ Cache (Ưu tiên Redis -> In-Memory Fallback)
 */
export async function getFromCache<T>(key: string): Promise<T | null> {
  // 1. Thử lấy từ Upstash Redis nếu có
  if (redis) {
    try {
      const data = await redis.get<T>(key);
      if (data !== null && data !== undefined) {
        return data;
      }
    } catch (err) {
      console.warn('Lỗi đọc Upstash Redis, fallback in-memory:', err);
    }
  }

  // 2. In-Memory Cache
  const entry = memoryCache.get(key);
  if (entry) {
    if (entry.expiresAt > Date.now()) {
      return entry.value as T;
    }
    memoryCache.delete(key);
  }

  return null;
}

/**
 * Lưu dữ liệu vào Cache với thời gian sống (TTL tính bằng giây)
 * Mặc định: 900 giây (15 phút)
 */
export async function setInCache<T>(key: string, value: T, ttlSeconds: number = 900): Promise<void> {
  // 1. Lưu vào In-Memory
  memoryCache.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });

  // 2. Lưu vào Upstash Redis nếu có
  if (redis) {
    try {
      await redis.set(key, value, { ex: ttlSeconds });
    } catch (err) {
      console.warn('Lỗi ghi Upstash Redis:', err);
    }
  }
}

/**
 * Wrapper helper: Tự động Cache kết quả của 1 async fetcher function
 */
export async function cacheOrFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds: number = 900
): Promise<T> {
  const cached = await getFromCache<T>(key);
  if (cached !== null && cached !== undefined) {
    return cached;
  }

  const fresh = await fetcher();
  if (fresh !== null && fresh !== undefined) {
    await setInCache(key, fresh, ttlSeconds);
  }
  return fresh;
}
