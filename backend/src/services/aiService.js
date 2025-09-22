const AIProviderFactory = require('./AIProviderFactory');
const logger = require('../utils/logger');

class AIService {
  constructor() {
    logger.info('AI Service initialized with multi-provider support');
  }

  /**
   * Create AI provider instance
   * @param {string} provider - Provider name (anthropic, openai, gemini)
   * @param {string} apiKey - API key for the provider
   * @param {Object} config - Additional configuration
   * @returns {BaseAIProvider} Provider instance
   */
  createProvider(provider, apiKey, config = {}) {
    if (!provider) {
      throw new Error('AI provider is required');
    }

    if (!apiKey) {
      throw new Error(`API key is required for ${provider}`);
    }

    try {
      logger.info('Creating AI provider', {
        provider,
        apiKeyLength: apiKey.length,
        apiKeyPrefix: apiKey.substring(0, 10) + '...'
      });
      
      return AIProviderFactory.createProvider(provider, apiKey, config);
    } catch (error) {
      logger.error(`Failed to create ${provider} provider:`, error);
      throw new Error(`Failed to create AI provider: ${error.message}`);
    }
  }

  /**
   * Get supported providers
   * @returns {Array} List of supported providers
   */
  getSupportedProviders() {
    return AIProviderFactory.getSupportedProviders();
  }

  /**
   * Validate provider and model combination
   * @param {string} provider - Provider name
   * @param {string} model - Model name
   * @returns {boolean} True if combination is valid
   */
  validateProviderModel(provider, model) {
    return AIProviderFactory.isModelSupported(provider, model);
  }

  /**
   * Generate a comprehensive README profile using the specified AI provider
   */
  async generateReadmeProfile(githubData, options = {}) {
    try {
      const {
        style = 'professional',
        includeStats = true,
        includeProjects = true,
        includeTechnologies = true,
        maxLength = 'medium',
        provider = 'anthropic',
        apiKey,
        model,
        existingReadme = null,
        generationMode = 'new' // 'new' or 'improve'
      } = options;

      if (!apiKey) {
        throw new Error(`API key is required for ${provider}`);
      }

      const aiProvider = this.createProvider(provider, apiKey, { model });

      logger.info('Generating README with AI', { 
        provider,
        style, 
        maxLength, 
        model: aiProvider.model,
        generationMode,
        hasExistingReadme: !!existingReadme
      });

      return await aiProvider.generateReadmeProfile(githubData, {
        style,
        includeStats,
        includeProjects,
        includeTechnologies,
        maxLength,
        existingReadme,
        generationMode
      });
    } catch (error) {
      logger.error('Error generating README profile:', error.message);
      throw new Error(`AI generation failed: ${error.message}`);
    }
  }

  /**
   * Generate project descriptions using AI analysis
   */
  async generateProjectDescriptions(repositories, options = {}) {
    try {
      const {
        provider = 'anthropic',
        apiKey,
        model,
        maxProjects = 6
      } = options;

      if (!apiKey) {
        throw new Error(`API key is required for ${provider}`);
      }

      const aiProvider = this.createProvider(provider, apiKey, { model });
      
      logger.info('Generating project descriptions with AI', {
        provider,
        model: aiProvider.model,
        maxProjects
      });

      return await aiProvider.generateProjectDescriptions(repositories, maxProjects);
    } catch (error) {
      logger.error('Error generating project descriptions:', error.message);
      throw new Error(`Project description generation failed: ${error.message}`);
    }
  }

  /**
   * Generate a professional summary based on GitHub activity
   */
  async generateProfessionalSummary(githubData, options = {}) {
    try {
      const {
        provider = 'anthropic',
        apiKey,
        model,
        targetAudience = 'general'
      } = options;

      if (!apiKey) {
        throw new Error(`API key is required for ${provider}`);
      }

      const aiProvider = this.createProvider(provider, apiKey, { model });

      logger.info('Generating professional summary with AI', {
        provider,
        model: aiProvider.model,
        targetAudience
      });

      return await aiProvider.generateProfessionalSummary(githubData, targetAudience);
    } catch (error) {
      logger.error('Error generating professional summary:', error.message);
      throw new Error(`Professional summary generation failed: ${error.message}`);
    }
  }

  /**
   * Generate skills assessment based on code analysis
   */
  async generateSkillsAssessment(githubData, options = {}) {
    try {
      const {
        provider = 'anthropic',
        apiKey,
        model
      } = options;

      if (!apiKey) {
        throw new Error(`API key is required for ${provider}`);
      }

      const aiProvider = this.createProvider(provider, apiKey, { model });

      logger.info('Generating skills assessment with AI', {
        provider,
        model: aiProvider.model
      });

      return await aiProvider.generateSkillsAssessment(githubData);
    } catch (error) {
      logger.error('Error generating skills assessment:', error.message);
      throw new Error(`Skills assessment generation failed: ${error.message}`);
    }
  }

  /**
   * Generate achievement highlights
   */
  async generateAchievementHighlights(githubData, options = {}) {
    try {
      const {
        provider = 'anthropic',
        apiKey,
        model,
        maxAchievements = 5
      } = options;

      if (!apiKey) {
        throw new Error(`API key is required for ${provider}`);
      }

      const aiProvider = this.createProvider(provider, apiKey, { model });

      logger.info('Generating achievement highlights with AI', {
        provider,
        model: aiProvider.model,
        maxAchievements
      });

      return await aiProvider.generateAchievementHighlights(githubData, maxAchievements);
    } catch (error) {
      logger.error('Error generating achievement highlights:', error.message);
      throw new Error(`Achievement generation failed: ${error.message}`);
    }
  }

}

module.exports = AIService;