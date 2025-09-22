const AnthropicProvider = require('./providers/AnthropicProvider');
const OpenAIProvider = require('./providers/OpenAIProvider');
const GeminiProvider = require('./providers/GeminiProvider');
const logger = require('../utils/logger');

class AIProviderFactory {
  static SUPPORTED_PROVIDERS = {
    anthropic: {
      name: 'Anthropic',
      description: 'Claude models by Anthropic',
      class: AnthropicProvider,
      models: ['claude-sonnet-4-20250514', 'claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229'],
      defaultModel: 'claude-sonnet-4-20250514'
    },
    openai: {
      name: 'OpenAI',
      description: 'GPT models by OpenAI',
      class: OpenAIProvider,
      models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo'],
      defaultModel: 'gpt-4o'
    },
    gemini: {
      name: 'Google Gemini',
      description: 'Gemini models by Google',
      class: GeminiProvider,
      models: ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.0-pro'],
      defaultModel: 'gemini-1.5-pro'
    }
  };

  /**
   * Create an AI provider instance
   * @param {string} providerName - Name of the provider (anthropic, openai, gemini)
   * @param {string} apiKey - API key for the provider
   * @param {Object} config - Additional configuration
   * @returns {BaseAIProvider} Provider instance
   */
  static createProvider(providerName, apiKey, config = {}) {
    const providerInfo = this.SUPPORTED_PROVIDERS[providerName];
    
    if (!providerInfo) {
      const supportedProviders = Object.keys(this.SUPPORTED_PROVIDERS).join(', ');
      throw new Error(`Unsupported AI provider: ${providerName}. Supported providers: ${supportedProviders}`);
    }

    if (!apiKey) {
      throw new Error(`API key is required for ${providerInfo.name}`);
    }

    try {
      const ProviderClass = providerInfo.class;
      const providerConfig = {
        model: config.model || providerInfo.defaultModel,
        ...config
      };

      const provider = new ProviderClass(apiKey, providerConfig);
      
      // Validate API key format
      if (!provider.validateApiKey()) {
        throw new Error(`Invalid API key format for ${providerInfo.name}`);
      }

      logger.info(`Created ${providerInfo.name} provider`, {
        provider: providerName,
        model: providerConfig.model
      });

      return provider;
    } catch (error) {
      logger.error(`Failed to create ${providerInfo.name} provider:`, error.message);
      throw new Error(`Failed to initialize ${providerInfo.name}: ${error.message}`);
    }
  }

  /**
   * Get information about all supported providers
   * @returns {Object} Provider information
   */
  static getSupportedProviders() {
    return Object.entries(this.SUPPORTED_PROVIDERS).map(([key, info]) => ({
      id: key,
      name: info.name,
      description: info.description,
      models: info.models,
      defaultModel: info.defaultModel
    }));
  }

  /**
   * Get information about a specific provider
   * @param {string} providerName - Provider name
   * @returns {Object|null} Provider information or null if not found
   */
  static getProviderInfo(providerName) {
    const info = this.SUPPORTED_PROVIDERS[providerName];
    if (!info) return null;

    return {
      id: providerName,
      name: info.name,
      description: info.description,
      models: info.models,
      defaultModel: info.defaultModel
    };
  }

  /**
   * Validate provider name
   * @param {string} providerName - Provider name to validate
   * @returns {boolean} True if provider is supported
   */
  static isProviderSupported(providerName) {
    return providerName in this.SUPPORTED_PROVIDERS;
  }

  /**
   * Validate model for a provider
   * @param {string} providerName - Provider name
   * @param {string} modelName - Model name
   * @returns {boolean} True if model is supported by the provider
   */
  static isModelSupported(providerName, modelName) {
    const providerInfo = this.SUPPORTED_PROVIDERS[providerName];
    return providerInfo && providerInfo.models.includes(modelName);
  }

  /**
   * Get API key format validation regex for a provider
   * @param {string} providerName - Provider name
   * @returns {RegExp|null} Validation regex or null
   */
  static getApiKeyValidationRegex(providerName) {
    switch (providerName) {
      case 'anthropic':
        return /^sk-ant-/;
      case 'openai':
        return /^sk-/;
      case 'gemini':
        return /^[A-Za-z0-9_-]{20,}/; // Basic length check for Gemini keys
      default:
        return null;
    }
  }

  /**
   * Validate API key format for a provider
   * @param {string} providerName - Provider name
   * @param {string} apiKey - API key to validate
   * @returns {boolean} True if API key format is valid
   */
  static validateApiKeyFormat(providerName, apiKey) {
    if (!apiKey || typeof apiKey !== 'string') return false;
    
    const regex = this.getApiKeyValidationRegex(providerName);
    return regex ? regex.test(apiKey) : apiKey.length > 0;
  }
}

module.exports = AIProviderFactory;