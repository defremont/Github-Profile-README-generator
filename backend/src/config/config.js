require('dotenv').config();

module.exports = {
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development'
  },
  github: {
    apiUrl: 'https://api.github.com',
    graphqlUrl: 'https://api.github.com/graphql',
    token: process.env.GITHUB_TOKEN
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: 'claude-sonnet-4-20250514',
    maxTokens: {
      short: 1000,
      medium: 2000,
      long: 3000,
      detailed: 4000
    }
  },
  cache: {
    ttl: {
      github: 3600, // 1 hour
      ai: 86400,    // 24 hours
      rate_limit: 900 // 15 minutes
    }
  },
  rateLimit: {
    github: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100 // requests per window
    },
    ai: {
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 50 // requests per hour
    }
  },
  security: {
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production'
  }
};