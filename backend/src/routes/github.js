const express = require('express');
const router = express.Router();
const GitHubService = require('../services/githubService');
const cacheService = require('../services/cacheService');
const { githubRateLimit } = require('../middleware/rateLimiter');
const logger = require('../utils/logger');
const Joi = require('joi');

const githubService = new GitHubService();

// Validation schemas
const profileSchema = Joi.object({
  username: Joi.string().alphanum().min(1).max(39).required(),
  includePrivate: Joi.boolean().default(false),
  detailed: Joi.boolean().default(true)
});

const repoSchema = Joi.object({
  owner: Joi.string().alphanum().min(1).max(39).required(),
  repo: Joi.string().min(1).max(100).required()
});

/**
 * GET /api/github/profile/:username
 * Get comprehensive user profile data
 */
router.get('/profile/:username', githubRateLimit, async (req, res) => {
  try {
    const { error, value } = profileSchema.validate({
      username: req.params.username,
      includePrivate: req.query.includePrivate === 'true',
      detailed: req.query.detailed !== 'false'
    });

    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { username, includePrivate, detailed } = value;
    const token = req.headers.authorization?.replace('Bearer ', '');

    // Check cache first
    const cacheKey = cacheService.generateGitHubKey(username, 'profile', token);
    const cachedData = cacheService.getGitHubData(cacheKey);

    if (cachedData) {
      logger.info(`Serving cached profile data for ${username}`);
      return res.json(cachedData);
    }

    // Validate token if private data is requested
    if (includePrivate && !token) {
      return res.status(401).json({ 
        error: 'GitHub token required to analyze private repositories. Please connect your GitHub account.' 
      });
    }

    // Fetch profile data
    const profileData = await githubService.getUserProfile(username, token, includePrivate);

    // Add contribution data if token is provided
    if (token && detailed) {
      try {
        const contributions = await githubService.getUserContributions(username, token);
        profileData.contributions = contributions;
      } catch (error) {
        logger.warn(`Could not fetch contribution data for ${username}:`, error.message);
      }
    }

    // Get detailed repository information for top repositories
    if (detailed && profileData.repositories.length > 0) {
      const topRepos = profileData.repositories
        .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
        .slice(0, 10);

      const repoDetails = await Promise.all(
        topRepos.map(async (repo) => {
          try {
            const details = await githubService.getRepositoryDetails(
              repo.owner.login, 
              repo.name, 
              token
            );
            return details;
          } catch (error) {
            logger.warn(`Could not fetch details for ${repo.name}:`, error.message);
            return repo;
          }
        })
      );

      profileData.detailedRepositories = repoDetails;
    }

    // Cache the result
    cacheService.setGitHubData(cacheKey, profileData);

    res.json(profileData);
  } catch (error) {
    logger.error('Error fetching GitHub profile:', error);
    
    if (error.response?.status === 404) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (error.response?.status === 403) {
      return res.status(403).json({ 
        error: 'GitHub API rate limit exceeded or access denied' 
      });
    }

    res.status(500).json({ error: 'Failed to fetch GitHub profile' });
  }
});

/**
 * GET /api/github/repository/:owner/:repo
 * Get detailed repository information
 */
router.get('/repository/:owner/:repo', githubRateLimit, async (req, res) => {
  try {
    const { error, value } = repoSchema.validate({
      owner: req.params.owner,
      repo: req.params.repo
    });

    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { owner, repo } = value;
    const token = req.headers.authorization?.replace('Bearer ', '');

    // Check cache first
    const cacheKey = cacheService.generateGitHubKey(`${owner}/${repo}`, 'repository', token);
    const cachedData = cacheService.getGitHubData(cacheKey);

    if (cachedData) {
      logger.info(`Serving cached repository data for ${owner}/${repo}`);
      return res.json(cachedData);
    }

    // Fetch repository data
    const repoData = await githubService.getRepositoryDetails(owner, repo, token);

    // Cache the result
    cacheService.setGitHubData(cacheKey, repoData);

    res.json(repoData);
  } catch (error) {
    logger.error(`Error fetching repository ${req.params.owner}/${req.params.repo}:`, error);
    
    if (error.response?.status === 404) {
      return res.status(404).json({ error: 'Repository not found' });
    }
    
    if (error.response?.status === 403) {
      return res.status(403).json({ 
        error: 'GitHub API rate limit exceeded or access denied' 
      });
    }

    res.status(500).json({ error: 'Failed to fetch repository data' });
  }
});

/**
 * GET /api/github/rate-limit
 * Check GitHub API rate limit status
 */
router.get('/rate-limit', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const rateLimitData = await githubService.checkRateLimit(token);
    
    // Add helpful context for the frontend
    const enhancedData = {
      ...rateLimitData,
      hasToken: !!token,
      percentage: Math.round(((rateLimitData.rate.limit - rateLimitData.rate.remaining) / rateLimitData.rate.limit) * 100),
      resetDate: new Date(rateLimitData.rate.reset * 1000).toISOString(),
      recommendation: token ? 
        'You have authenticated access with higher rate limits.' : 
        'Consider adding a GitHub token for higher rate limits (5,000/hour vs 60/hour).'
    };
    
    res.json(enhancedData);
  } catch (error) {
    logger.error('Error checking rate limit:', error);
    res.status(500).json({ 
      error: 'Failed to check rate limit',
      hasToken: !!req.headers.authorization,
      recommendation: 'Unable to check rate limit status. If you\'re experiencing issues, consider adding a GitHub token.'
    });
  }
});

/**
 * POST /api/github/validate-token
 * Validate GitHub token and return user info
 */
router.post('/validate-token', githubRateLimit, async (req, res) => {
  try {
    const token = req.body.token || req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(400).json({ error: 'Token required' });
    }

    // Try to fetch authenticated user to validate token
    const axios = require('axios');
    const headers = {
      'Accept': 'application/vnd.github.v3+json',
      'Authorization': `token ${token}`,
      'User-Agent': 'GitHub-README-Generator/1.0'
    };
    
    const response = await axios.get('https://api.github.com/user', { headers });
    
    res.json({
      valid: true,
      user: {
        login: response.data.login,
        name: response.data.name,
        avatar_url: response.data.avatar_url
      },
      scopes: response.headers['x-oauth-scopes']?.split(', ') || []
    });
  } catch (error) {
    logger.error('Token validation failed:', error);
    
    if (error.response?.status === 401) {
      return res.status(401).json({ 
        valid: false, 
        error: 'Invalid or expired token' 
      });
    }

    res.status(500).json({ 
      valid: false, 
      error: 'Token validation failed' 
    });
  }
});

/**
 * GET /api/github/search/users/:query
 * Search for GitHub users
 */
router.get('/search/users/:query', githubRateLimit, async (req, res) => {
  try {
    const query = req.params.query;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    
    if (!query || query.length < 2) {
      return res.status(400).json({ error: 'Query must be at least 2 characters' });
    }

    const token = req.headers.authorization?.replace('Bearer ', '');
    
    // Check cache
    const cacheKey = cacheService.generateGitHubKey(query, `search-users-${limit}`, token);
    const cachedData = cacheService.getGitHubData(cacheKey);

    if (cachedData) {
      return res.json(cachedData);
    }

    // Search users using GitHub API
    const axios = require('axios');
    const headers = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'GitHub-README-Generator/1.0'
    };

    if (token) {
      headers['Authorization'] = `token ${token}`;
    }

    const searchResponse = await axios.get(
      `https://api.github.com/search/users?q=${encodeURIComponent(query)}&per_page=${limit}`,
      { headers }
    );

    const result = {
      total_count: searchResponse.data.total_count,
      users: searchResponse.data.items.map(user => ({
        login: user.login,
        id: user.id,
        avatar_url: user.avatar_url,
        html_url: user.html_url,
        type: user.type
      }))
    };

    // Cache for shorter time since search results can change
    cacheService.setGitHubData(cacheKey, result, 1800); // 30 minutes

    res.json(result);
  } catch (error) {
    logger.error('User search failed:', error);
    res.status(500).json({ error: 'User search failed' });
  }
});

module.exports = router;