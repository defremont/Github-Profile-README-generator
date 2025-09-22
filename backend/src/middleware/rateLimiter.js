const rateLimit = require('express-rate-limit');
const { RateLimiterRedis, RateLimiterMemory } = require('rate-limiter-flexible');
const config = require('../config/config');
const logger = require('../utils/logger');

// Basic Express rate limiter for general API protection
const createBasicRateLimit = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
      res.status(429).json({ error: message });
    }
  });
};

// Advanced rate limiter for GitHub API calls
const githubRateLimiter = new RateLimiterMemory({
  keyGenerator: (req) => {
    const token = req.headers.authorization?.replace('Bearer ', '') || req.ip;
    return `github:${token.substring(0, 10)}`;
  },
  points: config.rateLimit.github.max,
  duration: config.rateLimit.github.windowMs / 1000,
  blockDuration: 60, // Block for 60 seconds if exceeded
});

// Advanced rate limiter for AI API calls
const aiRateLimiter = new RateLimiterMemory({
  keyGenerator: (req) => {
    return `ai:${req.ip}`;
  },
  points: config.rateLimit.ai.max,
  duration: config.rateLimit.ai.windowMs / 1000,
  blockDuration: 300, // Block for 5 minutes if exceeded
});

// Middleware for GitHub API rate limiting
const githubRateLimit = async (req, res, next) => {
  try {
    await githubRateLimiter.consume(req.ip);
    next();
  } catch (rejRes) {
    const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
    res.set('Retry-After', String(secs));
    logger.warn(`GitHub rate limit exceeded for ${req.ip}`);
    res.status(429).json({
      error: 'Too many GitHub API requests. Please try again later.',
      retryAfter: secs
    });
  }
};

// Middleware for AI API rate limiting
const aiRateLimit = async (req, res, next) => {
  try {
    await aiRateLimiter.consume(req.ip);
    next();
  } catch (rejRes) {
    const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
    res.set('Retry-After', String(secs));
    logger.warn(`AI rate limit exceeded for ${req.ip}`);
    res.status(429).json({
      error: 'Too many AI generation requests. Please try again later.',
      retryAfter: secs
    });
  }
};

// Cost-aware rate limiter for expensive AI operations
const costAwareRateLimit = (costPoints = 5) => {
  const costLimiter = new RateLimiterMemory({
    keyGenerator: (req) => `cost:${req.ip}`,
    points: 100, // Total cost points per hour
    duration: 3600,
    blockDuration: 3600,
  });

  return async (req, res, next) => {
    try {
      await costLimiter.consume(req.ip, costPoints);
      next();
    } catch (rejRes) {
      const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
      res.set('Retry-After', String(secs));
      logger.warn(`Cost-aware rate limit exceeded for ${req.ip} (cost: ${costPoints})`);
      res.status(429).json({
        error: 'API cost limit exceeded. Please try again later.',
        retryAfter: secs,
        costUsed: costPoints
      });
    }
  };
};

module.exports = {
  // Basic rate limiters
  general: createBasicRateLimit(15 * 60 * 1000, 100, 'Too many requests from this IP'),
  auth: createBasicRateLimit(15 * 60 * 1000, 5, 'Too many authentication attempts'),
  
  // Advanced rate limiters
  githubRateLimit,
  aiRateLimit,
  costAwareRateLimit,
  
  // Rate limiter instances for manual consumption
  githubRateLimiter,
  aiRateLimiter
};