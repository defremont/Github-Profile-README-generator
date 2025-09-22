const express = require('express');
const router = express.Router();
const AIService = require('../services/aiService');
const GitHubService = require('../services/githubService');
const cacheService = require('../services/cacheService');
const { aiRateLimit, costAwareRateLimit } = require('../middleware/rateLimiter');
const logger = require('../utils/logger');
const Joi = require('joi');

// Lazy-load services to ensure environment variables are loaded
let aiService = null;
let githubService = null;

const getAIService = () => {
  if (!aiService) {
    aiService = new AIService();
  }
  return aiService;
};

const getGitHubService = () => {
  if (!githubService) {
    githubService = new GitHubService();
  }
  return githubService;
};

// Validation schemas
const generateReadmeSchema = Joi.object({
  username: Joi.string().alphanum().min(1).max(39).required(),
  style: Joi.string().valid('professional', 'creative', 'technical', 'minimalist', 'academic').default('professional'),
  maxLength: Joi.string().valid('short', 'medium', 'long', 'detailed').default('medium'),
  includeStats: Joi.boolean().default(true),
  includeProjects: Joi.boolean().default(true),
  includeTechnologies: Joi.boolean().default(true),
  regenerate: Joi.boolean().default(false),
  generationMode: Joi.string().valid('new', 'improve').default('new'),
  provider: Joi.string().valid('anthropic', 'openai', 'gemini').default('anthropic'),
  apiKey: Joi.string().required(),
  model: Joi.string().allow('').optional()
});

const generateProjectsSchema = Joi.object({
  username: Joi.string().alphanum().min(1).max(39).required(),
  maxProjects: Joi.number().integer().min(1).max(10).default(6),
  regenerate: Joi.boolean().default(false),
  provider: Joi.string().valid('anthropic', 'openai', 'gemini').default('anthropic'),
  apiKey: Joi.string().required(),
  model: Joi.string().allow('').optional()
});

const generateSummarySchema = Joi.object({
  username: Joi.string().alphanum().min(1).max(39).required(),
  targetAudience: Joi.string().valid('general', 'technical', 'recruiter', 'academic').default('general'),
  regenerate: Joi.boolean().default(false),
  provider: Joi.string().valid('anthropic', 'openai', 'gemini').default('anthropic'),
  apiKey: Joi.string().required(),
  model: Joi.string().allow('').optional()
});

const generateSkillsSchema = Joi.object({
  username: Joi.string().alphanum().min(1).max(39).required(),
  regenerate: Joi.boolean().default(false),
  provider: Joi.string().valid('anthropic', 'openai', 'gemini').default('anthropic'),
  apiKey: Joi.string().required(),
  model: Joi.string().allow('').optional()
});

const generateAchievementsSchema = Joi.object({
  username: Joi.string().alphanum().min(1).max(39).required(),
  maxAchievements: Joi.number().integer().min(1).max(10).default(5),
  regenerate: Joi.boolean().default(false),
  provider: Joi.string().valid('anthropic', 'openai', 'gemini').default('anthropic'),
  apiKey: Joi.string().required(),
  model: Joi.string().allow('').optional()
});

/**
 * POST /api/ai/generate-readme
 * Generate a complete README profile using AI
 */
router.post('/generate-readme', aiRateLimit, costAwareRateLimit(10), async (req, res) => {
  try {
    const { error, value } = generateReadmeSchema.validate(req.body);
    
    if (error) {
      logger.error('Validation failed for generate-readme', {
        error: error.details[0].message,
        path: error.details[0].path,
        username: req.body.username,
        provider: req.body.provider
      });
      return res.status(400).json({ error: error.details[0].message });
    }

    const { username, style, maxLength, includeStats, includeProjects, includeTechnologies, regenerate, generationMode, provider, apiKey, model } = value;
    const token = req.headers.authorization?.replace('Bearer ', '');

    // Get GitHub data
    const githubCacheKey = cacheService.generateGitHubKey(username, 'profile', token);
    let githubData = cacheService.getGitHubData(githubCacheKey);

    if (!githubData) {
      logger.info(`Fetching fresh GitHub data for ${username}`);
      githubData = await getGitHubService().getUserProfile(username, token);
      cacheService.setGitHubData(githubCacheKey, githubData);
    }

    // Always get existing README content for AI context
    let existingReadme = null;
    let hasExistingReadme = false;
    try {
      const readmeData = await getGitHubService().getExistingReadme(username, token);
      if (readmeData.exists) {
        existingReadme = readmeData.content;
        hasExistingReadme = true;
        logger.info(`Found existing README for AI context: ${readmeData.size} bytes`, {
          mode: generationMode,
          hasContent: !!existingReadme
        });
      } else {
        logger.info(`No existing README found for ${username} - generating from scratch`, {
          reason: readmeData.reason
        });
      }
    } catch (error) {
      logger.warn(`Could not fetch existing README for ${username}:`, error.message);
    }

    // Check cache first (unless regeneration is requested) - include README existence in cache key
    const cacheKey = cacheService.generateAIKey(username, { 
      type: 'readme', 
      provider,
      model,
      style, 
      maxLength, 
      includeStats, 
      includeProjects, 
      includeTechnologies,
      generationMode,
      hasExistingReadme
    });

    if (!regenerate) {
      const cachedReadme = cacheService.getAIContent(cacheKey);
      if (cachedReadme) {
        logger.info(`Serving cached README for ${username}`);
        return res.json(cachedReadme);
      }
    }

    // Generate README using AI
    const readmeResult = await getAIService().generateReadmeProfile(githubData, {
      style,
      maxLength,
      includeStats,
      includeProjects,
      includeTechnologies,
      provider,
      apiKey,
      model,
      existingReadme,
      generationMode
    });

    // Cache the result
    cacheService.setAIContent(cacheKey, readmeResult);

    // Log usage for cost tracking
    logger.info(`Generated README for ${username}`, {
      username,
      provider,
      model: readmeResult.metadata.model,
      style,
      maxLength,
      tokensUsed: readmeResult.metadata.tokensUsed,
      cost: estimateAPICost(provider, readmeResult.metadata.tokensUsed)
    });

    res.json(readmeResult);
  } catch (error) {
    logger.error('README generation failed:', error);
    
    if (error.message.includes('GitHub profile')) {
      return res.status(404).json({ error: 'GitHub profile not found or inaccessible' });
    }
    
    if (error.message.includes('rate limit')) {
      return res.status(429).json({ error: 'API rate limit exceeded' });
    }

    res.status(500).json({ error: 'README generation failed' });
  }
});

/**
 * POST /api/ai/generate-projects
 * Generate AI descriptions for top projects
 */
router.post('/generate-projects', aiRateLimit, costAwareRateLimit(5), async (req, res) => {
  try {
    const { error, value } = generateProjectsSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { username, maxProjects, regenerate, provider, apiKey, model } = value;
    const token = req.headers.authorization?.replace('Bearer ', '');

    // Check cache
    const cacheKey = cacheService.generateAIKey(username, { 
      type: 'projects',
      provider,
      model,
      maxProjects 
    });

    if (!regenerate) {
      const cachedProjects = cacheService.getAIContent(cacheKey);
      if (cachedProjects) {
        logger.info(`Serving cached project descriptions for ${username}`);
        return res.json(cachedProjects);
      }
    }

    // Get GitHub data
    const githubCacheKey = cacheService.generateGitHubKey(username, 'profile', token);
    let githubData = cacheService.getGitHubData(githubCacheKey);

    if (!githubData) {
      githubData = await getGitHubService().getUserProfile(username, token);
      cacheService.setGitHubData(githubCacheKey, githubData);
    }

    // Generate project descriptions
    const projectsResult = await getAIService().generateProjectDescriptions(
      githubData.repositories, 
      {
        provider,
        apiKey,
        model,
        maxProjects
      }
    );

    // Cache the result
    cacheService.setAIContent(cacheKey, projectsResult);

    logger.info(`Generated project descriptions for ${username}`, {
      username,
      provider,
      model: projectsResult.metadata.model,
      projectCount: Object.keys(projectsResult.descriptions).length,
      tokensUsed: projectsResult.metadata.tokensUsed
    });

    res.json(projectsResult);
  } catch (error) {
    logger.error('Project description generation failed:', error);
    res.status(500).json({ error: 'Project description generation failed' });
  }
});

/**
 * POST /api/ai/generate-summary
 * Generate a professional summary
 */
router.post('/generate-summary', aiRateLimit, costAwareRateLimit(3), async (req, res) => {
  try {
    const { error, value } = generateSummarySchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { username, targetAudience, regenerate, provider, apiKey, model } = value;
    const token = req.headers.authorization?.replace('Bearer ', '');

    // Check cache
    const cacheKey = cacheService.generateAIKey(username, { 
      type: 'summary',
      provider,
      model,
      targetAudience 
    });

    if (!regenerate) {
      const cachedSummary = cacheService.getAIContent(cacheKey);
      if (cachedSummary) {
        logger.info(`Serving cached summary for ${username}`);
        return res.json(cachedSummary);
      }
    }

    // Get GitHub data
    const githubCacheKey = cacheService.generateGitHubKey(username, 'profile', token);
    let githubData = cacheService.getGitHubData(githubCacheKey);

    if (!githubData) {
      githubData = await getGitHubService().getUserProfile(username, token);
      cacheService.setGitHubData(githubCacheKey, githubData);
    }

    // Generate summary
    const summaryResult = await getAIService().generateProfessionalSummary(githubData, {
      provider,
      apiKey,
      model,
      targetAudience
    });

    // Cache the result
    cacheService.setAIContent(cacheKey, summaryResult);

    logger.info(`Generated summary for ${username}`, {
      username,
      provider,
      model: summaryResult.metadata.model,
      targetAudience,
      tokensUsed: summaryResult.metadata.tokensUsed
    });

    res.json(summaryResult);
  } catch (error) {
    logger.error('Summary generation failed:', error);
    res.status(500).json({ error: 'Summary generation failed' });
  }
});

/**
 * POST /api/ai/generate-skills
 * Generate skills assessment
 */
router.post('/generate-skills', aiRateLimit, costAwareRateLimit(5), async (req, res) => {
  try {
    const { error, value } = generateSkillsSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { username, regenerate, provider, apiKey, model } = value;

    const token = req.headers.authorization?.replace('Bearer ', '');

    // Check cache
    const cacheKey = cacheService.generateAIKey(username, { 
      type: 'skills',
      provider,
      model
    });
    const cachedSkills = cacheService.getAIContent(cacheKey);

    if (cachedSkills && !regenerate) {
      logger.info(`Serving cached skills assessment for ${username}`);
      return res.json(cachedSkills);
    }

    // Get GitHub data
    const githubCacheKey = cacheService.generateGitHubKey(username, 'profile', token);
    let githubData = cacheService.getGitHubData(githubCacheKey);

    if (!githubData) {
      githubData = await getGitHubService().getUserProfile(username, token);
      cacheService.setGitHubData(githubCacheKey, githubData);
    }

    // Generate skills assessment
    const skillsResult = await getAIService().generateSkillsAssessment(githubData, {
      provider,
      apiKey,
      model
    });

    // Cache the result
    cacheService.setAIContent(cacheKey, skillsResult);

    logger.info(`Generated skills assessment for ${username}`, {
      username,
      provider,
      model: skillsResult.metadata.model,
      tokensUsed: skillsResult.metadata.tokensUsed
    });

    res.json(skillsResult);
  } catch (error) {
    logger.error('Skills assessment generation failed:', error);
    res.status(500).json({ error: 'Skills assessment generation failed' });
  }
});

/**
 * POST /api/ai/generate-achievements
 * Generate achievement highlights
 */
router.post('/generate-achievements', aiRateLimit, costAwareRateLimit(3), async (req, res) => {
  try {
    const { error, value } = generateAchievementsSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { username, maxAchievements, regenerate, provider, apiKey, model } = value;

    const token = req.headers.authorization?.replace('Bearer ', '');

    // Check cache
    const cacheKey = cacheService.generateAIKey(username, { 
      type: 'achievements',
      provider,
      model,
      maxAchievements 
    });

    if (!regenerate) {
      const cachedAchievements = cacheService.getAIContent(cacheKey);
      if (cachedAchievements) {
        logger.info(`Serving cached achievements for ${username}`);
        return res.json(cachedAchievements);
      }
    }

    // Get GitHub data
    const githubCacheKey = cacheService.generateGitHubKey(username, 'profile', token);
    let githubData = cacheService.getGitHubData(githubCacheKey);

    if (!githubData) {
      githubData = await getGitHubService().getUserProfile(username, token);
      cacheService.setGitHubData(githubCacheKey, githubData);
    }

    // Generate achievements
    const achievementsResult = await getAIService().generateAchievementHighlights(
      githubData, 
      {
        provider,
        apiKey,
        model,
        maxAchievements
      }
    );

    // Cache the result
    cacheService.setAIContent(cacheKey, achievementsResult);

    logger.info(`Generated achievements for ${username}`, {
      username,
      provider,
      model: achievementsResult.metadata.model,
      achievementCount: achievementsResult.achievements.length,
      tokensUsed: achievementsResult.metadata.tokensUsed
    });

    res.json(achievementsResult);
  } catch (error) {
    logger.error('Achievement generation failed:', error);
    res.status(500).json({ error: 'Achievement generation failed' });
  }
});

/**
 * GET /api/ai/providers
 * Get supported AI providers and their models
 */
router.get('/providers', async (req, res) => {
  try {
    const providers = getAIService().getSupportedProviders();
    res.json({ providers });
  } catch (error) {
    logger.error('Failed to get providers:', error);
    res.status(500).json({ error: 'Failed to get providers' });
  }
});

/**
 * GET /api/ai/usage-stats
 * Get AI usage statistics (admin endpoint)
 */
router.get('/usage-stats', async (req, res) => {
  try {
    const cacheStats = cacheService.getStats();
    
    res.json({
      cacheStats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Failed to get usage stats:', error);
    res.status(500).json({ error: 'Failed to get usage stats' });
  }
});

/**
 * Estimate API cost based on provider and token usage
 */
function estimateAPICost(provider, tokens) {
  const pricing = {
    anthropic: 0.000003,  // $3 per million tokens (Claude Sonnet)
    openai: 0.000005,     // $5 per million tokens (GPT-4)
    gemini: 0.000002      // $2 per million tokens (Gemini Pro)
  };
  
  const costPerToken = pricing[provider] || pricing.anthropic;
  return tokens * costPerToken;
}

module.exports = router;