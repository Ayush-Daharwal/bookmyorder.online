// High-performance in-memory caching for bookmyorder.online
// Reduces database lookups and eliminates latency for high-traffic routes

class CacheService {
  constructor() {
    this.store = new Map();
  }

  set(key, value, ttlSeconds = 180) {
    const expiresAt = Date.now() + ttlSeconds * 1000;
    this.store.set(key, { value, expiresAt });
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return entry.value;
  }

  del(key) {
    this.store.delete(key);
  }

  clearPattern(prefix) {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
      }
    }
  }

  clearAll() {
    this.store.clear();
  }

  invalidateRestaurantCache() {
    this.clearPattern('restaurants');
    this.clearPattern('restaurant:');
    this.clearPattern('admin:');
  }
}

export const cacheService = new CacheService();
export default cacheService;
