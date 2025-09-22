const NodeCache = require('node-cache');
const logger = require('../utils/logger');
const config = require('../config/config');

class CacheService {
  constructor() {
    this.githubCache = new NodeCache({ stdTTL: config.cache.ttl.github });
    this.aiCache = new NodeCache({ stdTTL: config.cache.ttl.ai });
    this.rateLimitCache = new NodeCache({ stdTTL: config.cache.ttl.rate_limit });
  }

  /**
   * GitHub data caching
   */
  getGitHubData(key) {
    try {
      return this.githubCache.get(key);
    } catch (error) {
      logger.error('Error getting GitHub cache:', error);
      return null;
    }
  }

  setGitHubData(key, data, ttl = null) {
    try {
      if (ttl) {
        return this.githubCache.set(key, data, ttl);
      }
      return this.githubCache.set(key, data);
    } catch (error) {
      logger.error('Error setting GitHub cache:', error);
      return false;
    }
  }

  /**
   * AI generated content caching
   */
  getAIContent(key) {
    try {
      return this.aiCache.get(key);
    } catch (error) {
      logger.error('Error getting AI cache:', error);
      return null;
    }
  }

  setAIContent(key, content, ttl = null) {
    try {
      if (ttl) {
        return this.aiCache.set(key, content, ttl);
      }
      return this.aiCache.set(key, content);
    } catch (error) {
      logger.error('Error setting AI cache:', error);
      return false;
    }
  }

  /**
   * Rate limiting cache
   */
  getRateLimit(key) {
    try {
      return this.rateLimitCache.get(key);
    } catch (error) {
      logger.error('Error getting rate limit cache:', error);
      return null;
    }
  }

  setRateLimit(key, data, ttl = null) {
    try {
      if (ttl) {
        return this.rateLimitCache.set(key, data, ttl);
      }
      return this.rateLimitCache.set(key, data);
    } catch (error) {
      logger.error('Error setting rate limit cache:', error);
      return false;
    }
  }

  /**
   * Generate cache keys
   */
  generateGitHubKey(username, endpoint, token = null) {
    const tokenHash = token ? this.hashToken(token) : 'anonymous';
    return `github:${username}:${endpoint}:${tokenHash}`;
  }

  generateAIKey(username, options) {
    const optionsHash = this.hashObject(options);
    return `ai:${username}:${optionsHash}`;
  }

  generateRateLimitKey(identifier, service) {
    return `ratelimit:${service}:${identifier}`;
  }

  /**
   * Cache statistics
   */
  getStats() {
    return {
      github: {
        keys: this.githubCache.keys().length,
        stats: this.githubCache.getStats()
      },
      ai: {
        keys: this.aiCache.keys().length,
        stats: this.aiCache.getStats()
      },
      rateLimit: {
        keys: this.rateLimitCache.keys().length,
        stats: this.rateLimitCache.getStats()
      }
    };
  }

  /**
   * Clear specific caches
   */
  clearGitHubCache() {
    this.githubCache.flushAll();
    logger.info('GitHub cache cleared');
  }

  clearAICache() {
    this.aiCache.flushAll();
    logger.info('AI cache cleared');
  }

  clearAllCaches() {
    this.githubCache.flushAll();
    this.aiCache.flushAll();
    this.rateLimitCache.flushAll();
    logger.info('All caches cleared');
  }

  /**
   * Utility methods
   */
  hashToken(token) {
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(token).digest('hex').substring(0, 16);
  }

  hashObject(obj) {
    const crypto = require('crypto');
    return crypto.createHash('md5').update(JSON.stringify(obj)).digest('hex').substring(0, 8);
  }
}

module.exports = new CacheService();