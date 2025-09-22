const logger = require('./logger');

/**
 * GitHub API Rate Limit Helper
 * Provides utilities for handling and monitoring GitHub API rate limits
 */
class RateLimitHelper {
  /**
   * Check if an error is a rate limit error
   */
  static isRateLimitError(error) {
    return error.response?.status === 403 && 
           (error.response?.headers?.['x-ratelimit-remaining'] === '0' ||
            error.message?.toLowerCase().includes('rate limit'));
  }

  /**
   * Check if an error is due to missing authentication
   */
  static isAuthenticationError(error) {
    return error.response?.status === 401 ||
           (error.response?.status === 403 && !this.isRateLimitError(error));
  }

  /**
   * Get rate limit information from response headers
   */
  static getRateLimitInfo(response) {
    const headers = response.headers || {};
    return {
      limit: parseInt(headers['x-ratelimit-limit']) || 0,
      remaining: parseInt(headers['x-ratelimit-remaining']) || 0,
      reset: parseInt(headers['x-ratelimit-reset']) || 0,
      resetDate: headers['x-ratelimit-reset'] ? 
        new Date(parseInt(headers['x-ratelimit-reset']) * 1000) : null
    };
  }

  /**
   * Log rate limit information
   */
  static logRateLimit(response, context = '') {
    const rateLimitInfo = this.getRateLimitInfo(response);
    
    if (rateLimitInfo.limit > 0) {
      logger.info(`GitHub API rate limit status${context ? ` (${context})` : ''}`, {
        limit: rateLimitInfo.limit,
        remaining: rateLimitInfo.remaining,
        resetAt: rateLimitInfo.resetDate?.toISOString(),
        percentageUsed: Math.round(((rateLimitInfo.limit - rateLimitInfo.remaining) / rateLimitInfo.limit) * 100)
      });

      // Warn when rate limit is getting low
      if (rateLimitInfo.remaining < rateLimitInfo.limit * 0.1) {
        logger.warn('GitHub API rate limit is running low', {
          remaining: rateLimitInfo.remaining,
          resetAt: rateLimitInfo.resetDate?.toISOString()
        });
      }
    }
  }

  /**
   * Create a user-friendly error message for rate limit issues
   */
  static createRateLimitErrorMessage(hasToken = false) {
    if (!hasToken) {
      return 'GitHub API rate limit exceeded (60 requests/hour without authentication). To continue, please:\n' +
             '1. Wait for the rate limit to reset (usually within an hour)\n' +
             '2. Or add a GitHub token in Settings for higher limits (5,000 requests/hour)\n' +
             '3. Create a token at: https://github.com/settings/tokens';
    } else {
      return 'GitHub API rate limit exceeded for authenticated requests. Please wait for the limit to reset or try again later.';
    }
  }

  /**
   * Create a user-friendly error message for authentication issues
   */
  static createAuthErrorMessage(error) {
    if (error.response?.status === 401) {
      return 'Invalid GitHub token. Please check your token in Settings and ensure it has the necessary permissions.';
    } else if (error.response?.status === 403) {
      return 'GitHub API access forbidden. Your token may lack required permissions or the resource may be private.';
    }
    return 'Authentication error. Please check your GitHub token.';
  }

  /**
   * Get recommended action for the user based on error type
   */
  static getRecommendedAction(error, hasToken = false) {
    if (this.isRateLimitError(error)) {
      return {
        type: 'rate_limit',
        message: this.createRateLimitErrorMessage(hasToken),
        actionRequired: !hasToken ? 'add_token' : 'wait',
        severity: 'warning'
      };
    } else if (this.isAuthenticationError(error)) {
      return {
        type: 'auth_error',
        message: this.createAuthErrorMessage(error),
        actionRequired: 'check_token',
        severity: 'error'
      };
    } else if (error.response?.status === 404) {
      return {
        type: 'not_found',
        message: 'The requested GitHub user or repository was not found. Please check the username and try again.',
        actionRequired: 'check_username',
        severity: 'error'
      };
    }

    return {
      type: 'unknown',
      message: `Request failed: ${error.message}`,
      actionRequired: 'retry',
      severity: 'error'
    };
  }
}

module.exports = RateLimitHelper;