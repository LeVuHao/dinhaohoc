/**
 * Redis Cache Service — Performance optimization for DinHaoHoc
 *
 * Caching strategy:
 * - Public recommendations: TTL 5 minutes (hot data, many reads)
 * - User-specific recommendations: TTL 10 minutes (personalized)
 * - Search results: TTL 2 minutes (fresh results)
 * - Suggestions/autocomplete: TTL 10 minutes (stable data)
 * - Trending/New/Top: TTL 5 minutes (updated frequently)
 *
 * Cache invalidation:
 * - Course published/updated → invalidate trending, top, featured caches
 * - Review added → invalidate rating-related caches
 * - New enrollment → invalidate teacher stats caches
 */

import Redis from 'ioredis';

let redis = null;
let isConnected = false;

// ─── Redis Client Setup ────────────────────────────────────────────────────────

function createRedisClient() {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: 3,
    retryDelayOnFailover: 100,
    lazyConnect: true,
    enableOfflineQueue: false,
    connectTimeout: 5000,
  });

  client.on('connect', () => {
    console.log('[Redis] Connected successfully');
    isConnected = true;
  });

  client.on('error', (err) => {
    console.error('[Redis] Connection error:', err.message);
    isConnected = false;
  });

  client.on('close', () => {
    console.log('[Redis] Connection closed');
    isConnected = false;
  });

  return client;
}

/**
 * Lazy-init Redis — only connect if REDIS_URL is configured
 */
function getRedis() {
  if (!process.env.REDIS_URL) {
    return null;
  }

  if (!redis) {
    redis = createRedisClient();
  }

  if (!isConnected) {
    redis.connect().catch(() => { /* ignore — will work on next call */ });
  }

  return redis;
}

// ─── Generic Cache Helpers ──────────────────────────────────────────────────────

/**
 * Get cached data, fallback to fetchFn if miss
 */
async function cacheGetOrSet(key, fetchFn, ttlSeconds) {
  const client = getRedis();
  if (!client) {
    // No Redis configured — just call the original function
    return fetchFn();
  }

  try {
    const cached = await client.get(key);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (err) {
    console.warn('[Redis] GET failed:', err.message);
  }

  // Cache miss — call the original function
  const data = await fetchFn();

  try {
    await client.setex(key, ttlSeconds, JSON.stringify(data));
  } catch (err) {
    console.warn('[Redis] SET failed:', err.message);
  }

  return data;
}

/**
 * Invalidate cache by key pattern
 */
async function cacheInvalidate(pattern) {
  const client = getRedis();
  if (!client) return;

  try {
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(...keys);
      console.log(`[Redis] Invalidated ${keys.length} keys matching: ${pattern}`);
    }
  } catch (err) {
    console.warn('[Redis] INVALIDATE failed:', err.message);
  }
}

/**
 * Invalidate multiple cache keys
 */
async function cacheInvalidateMany(patterns) {
  await Promise.all(patterns.map(p => cacheInvalidate(p)));
}

// ─── Key Generators ────────────────────────────────────────────────────────────

const KEYS = {
  // Public recommendations
  publicRecommendations: (limit) => `recommend:public:${limit}`,

  // User-specific recommendations
  userRecommendations: (userId, limit) => `recommend:user:${userId}:${limit}`,

  // Search results (page + filters included in key)
  search: (q, filters) => {
    const f = JSON.stringify(filters || {});
    const hash = simpleHash(q + f);
    return `search:${hash}`;
  },

  // Autocomplete suggestions
  suggestions: (q) => `suggestions:${q.toLowerCase().trim()}`,

  // Pre-computed lists
  trending: (limit) => `courses:trending:${limit}`,
  newest: (limit) => `courses:newest:${limit}`,
  topRated: (limit) => `courses:toprated:${limit}`,
  free: (limit) => `courses:free:${limit}`,
  featured: (limit) => `courses:featured:${limit}`,

  // Course detail (slug-based)
  course: (slug) => `course:${slug}`,

  // Teacher stats
  teacherStats: (teacherId) => `teacher:${teacherId}:stats`,

  // Stats aggregates
  courseStats: () => `stats:courses`,
  categoryStats: () => `stats:categories`,
};

// ─── TTL Constants ───────────────────────────────────────────────────────────────

const TTL = {
  SHORT: 60,       // 1 minute — search results
  MEDIUM: 300,     // 5 minutes — trending, featured
  LONG: 600,       // 10 minutes — recommendations, suggestions
};

// ─── Cache Wrappers ─────────────────────────────────────────────────────────────

/**
 * Cache public recommendations
 */
async function getPublicRecommendations(fetchFn, limit = 6) {
  const key = KEYS.publicRecommendations(limit);
  return cacheGetOrSet(key, fetchFn, TTL.LONG);
}

/**
 * Cache user-specific recommendations
 */
async function getUserRecommendations(userId, fetchFn, limit = 6) {
  const key = KEYS.userRecommendations(userId, limit);
  return cacheGetOrSet(key, fetchFn, TTL.LONG);
}

/**
 * Cache search results
 */
async function getSearchResults(q, filters, fetchFn) {
  // Don't cache empty queries or queries with price filters (too dynamic)
  if (!q && !filters?.minPrice && !filters?.maxPrice) {
    const key = KEYS.search(q, filters);
    return cacheGetOrSet(key, fetchFn, TTL.SHORT);
  }
  return fetchFn(); // Don't cache dynamic searches
}

/**
 * Cache search suggestions
 */
async function getSearchSuggestions(q, fetchFn) {
  if (!q || q.length < 2) return fetchFn();
  const key = KEYS.suggestions(q);
  return cacheGetOrSet(key, fetchFn, TTL.LONG);
}

/**
 * Cache trending courses
 */
async function getTrendingCourses(fetchFn, limit = 8) {
  const key = KEYS.trending(limit);
  return cacheGetOrSet(key, fetchFn, TTL.MEDIUM);
}

/**
 * Cache newest courses
 */
async function getNewestCourses(fetchFn, limit = 8) {
  const key = KEYS.newest(limit);
  return cacheGetOrSet(key, fetchFn, TTL.MEDIUM);
}

/**
 * Cache top rated courses
 */
async function getTopRatedCourses(fetchFn, limit = 8) {
  const key = KEYS.topRated(limit);
  return cacheGetOrSet(key, fetchFn, TTL.MEDIUM);
}

/**
 * Cache free courses
 */
async function getFreeCourses(fetchFn, limit = 8) {
  const key = KEYS.free(limit);
  return cacheGetOrSet(key, fetchFn, TTL.MEDIUM);
}

/**
 * Cache featured courses
 */
async function getFeaturedCourses(fetchFn, limit = 6) {
  const key = KEYS.featured(limit);
  return cacheGetOrSet(key, fetchFn, TTL.MEDIUM);
}

/**
 * Cache course stats
 */
async function getCourseStats(fetchFn) {
  return cacheGetOrSet(KEYS.courseStats(), fetchFn, TTL.MEDIUM);
}

/**
 * Cache teacher dashboard stats
 */
async function getTeacherStats(teacherId, fetchFn) {
  const key = KEYS.teacherStats(teacherId);
  return cacheGetOrSet(key, fetchFn, TTL.MEDIUM);
}

// ─── Invalidation Triggers ─────────────────────────────────────────────────────

/**
 * Khi khóa học được tạo / cập nhật / duyệt
 */
async function invalidateOnCourseChange() {
  await cacheInvalidateMany([
    'courses:trending:*',
    'courses:newest:*',
    'courses:toprated:*',
    'courses:featured:*',
    'courses:free:*',
    'recommend:public:*',
    'search:*',
    'suggestions:*',
    'stats:*',
  ]);
}

/**
 * Khi có review mới → invalidate rating caches
 */
async function invalidateOnReview(courseId) {
  await cacheInvalidateMany([
    'courses:toprated:*',
    'courses:featured:*',
    'recommend:public:*',
    `course:${courseId}`,
  ]);
}

/**
 * Khi user mới enroll → invalidate user recommendations
 */
async function invalidateOnEnrollment(userId) {
  await cacheInvalidate(`recommend:user:${userId}:*`);
}

/**
 * Khi teacher stats thay đổi
 */
async function invalidateTeacherStats(teacherId) {
  await cacheInvalidate(`teacher:${teacherId}:stats`);
}

/**
 * Khi category thay đổi
 */
async function invalidateCategories() {
  await cacheInvalidate('stats:categories');
  await cacheInvalidate('suggestions:*');
}

// ─── Utilities ────────────────────────────────────────────────────────────────

/**
 * Simple string hash for search cache keys
 */
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

/**
 * Health check
 */
async function healthCheck() {
  const client = getRedis();
  if (!client) return { status: 'disabled', reason: 'REDIS_URL not configured' };

  try {
    const pong = await client.ping();
    return { status: 'connected', ping: pong };
  } catch (err) {
    return { status: 'error', reason: err.message };
  }
}

export {
  getPublicRecommendations,
  getUserRecommendations,
  getSearchResults,
  getSearchSuggestions,
  getTrendingCourses,
  getNewestCourses,
  getTopRatedCourses,
  getFreeCourses,
  getFeaturedCourses,
  getCourseStats,
  getTeacherStats,
  invalidateOnCourseChange,
  invalidateOnReview,
  invalidateOnEnrollment,
  invalidateTeacherStats,
  invalidateCategories,
  cacheInvalidate,
  KEYS,
  healthCheck,
};
