/**
 * Base class for AI providers
 * Defines the interface that all AI providers must implement
 */
class BaseAIProvider {
  constructor(apiKey, config = {}) {
    if (!apiKey) {
      throw new Error('API key is required');
    }
    this.apiKey = apiKey;
    this.config = config;
  }

  /**
   * Generate a README profile using the AI provider
   * @param {Object} githubData - GitHub profile data
   * @param {Object} options - Generation options
   * @returns {Promise<Object>} Generated content with metadata
   */
  async generateReadmeProfile(githubData, options = {}) {
    throw new Error('generateReadmeProfile must be implemented by provider');
  }

  /**
   * Generate project descriptions
   * @param {Array} repositories - Array of repository objects
   * @param {number} maxProjects - Maximum number of projects to process
   * @returns {Promise<Object>} Generated descriptions with metadata
   */
  async generateProjectDescriptions(repositories, maxProjects = 6) {
    throw new Error('generateProjectDescriptions must be implemented by provider');
  }

  /**
   * Generate professional summary
   * @param {Object} githubData - GitHub profile data
   * @param {string} targetAudience - Target audience for the summary
   * @returns {Promise<Object>} Generated summary with metadata
   */
  async generateProfessionalSummary(githubData, targetAudience = 'general') {
    throw new Error('generateProfessionalSummary must be implemented by provider');
  }

  /**
   * Generate skills assessment
   * @param {Object} githubData - GitHub profile data
   * @returns {Promise<Object>} Generated skills assessment with metadata
   */
  async generateSkillsAssessment(githubData) {
    throw new Error('generateSkillsAssessment must be implemented by provider');
  }

  /**
   * Generate achievement highlights
   * @param {Object} githubData - GitHub profile data
   * @param {number} maxAchievements - Maximum number of achievements
   * @returns {Promise<Object>} Generated achievements with metadata
   */
  async generateAchievementHighlights(githubData, maxAchievements = 5) {
    throw new Error('generateAchievementHighlights must be implemented by provider');
  }

  /**
   * Get provider name
   * @returns {string} Provider name
   */
  getProviderName() {
    throw new Error('getProviderName must be implemented by provider');
  }

  /**
   * Get supported models for this provider
   * @returns {Array<string>} Array of supported model names
   */
  getSupportedModels() {
    throw new Error('getSupportedModels must be implemented by provider');
  }

  /**
   * Validate API key format (basic validation)
   * @returns {boolean} True if API key format is valid
   */
  validateApiKey() {
    return typeof this.apiKey === 'string' && this.apiKey.length > 0;
  }

  /**
   * Get max tokens for different content lengths
   * @param {string} maxLength - Content length preference
   * @returns {number} Token limit
   */
  getMaxTokensForLength(maxLength) {
    const tokenLimits = {
      short: 1000,
      medium: 2000,
      long: 3000,
      detailed: 4000
    };
    return tokenLimits[maxLength] || 2000;
  }

  /**
   * Common helper method to select top repositories
   * @param {Array} repositories - Repository array
   * @param {number} maxCount - Maximum count to return
   * @returns {Array} Top repositories
   */
  selectTopRepositories(repositories, maxCount) {
    return repositories
      .filter(repo => !repo.fork)
      .sort((a, b) => {
        const scoreA = (a.stargazers_count || 0) * 2 + (a.forks_count || 0) + 
                      (new Date(a.updated_at).getTime() / 1000000000);
        const scoreB = (b.stargazers_count || 0) * 2 + (b.forks_count || 0) + 
                      (new Date(b.updated_at).getTime() / 1000000000);
        return scoreB - scoreA;
      })
      .slice(0, maxCount);
  }

  /**
   * Common helper to format repositories for prompts
   * @param {Array} repositories - Repository array
   * @param {Object} stats - GitHub stats
   * @returns {string} Formatted repository information
   */
  formatRepositoriesForPrompt(repositories, stats) {
    const topRepos = repositories
      .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
      .slice(0, 8);

    return `Top Repositories:
${topRepos.map(repo => `
- **${repo.name}**: ${repo.description || 'No description'}
  - Language: ${repo.language || 'Not specified'}
  - Stars: ${repo.stargazers_count}, Forks: ${repo.forks_count}
  - Size: ${repo.size} KB
  - Complexity: ${repo.complexity?.level || 'basic'}
`).join('')}

Repository Statistics:
- Total: ${stats.totalRepositories} (${stats.publicRepositories} public)
- Average stars per repo: ${stats.averageStarsPerRepo}
- Repository categories: ${Object.entries(stats.repositoryCategories).map(([k,v]) => `${k}(${v})`).join(', ')}`;
  }

  /**
   * Get style instructions for different README styles
   * @param {string} style - Style preference
   * @returns {string} Style instructions
   */
  getStyleInstructions(style) {
    const styles = {
      professional: 'Create a clean, corporate-friendly profile emphasizing skills, experience, and professional achievements. Use formal language and focus on career highlights.',
      creative: 'Use a more personal, engaging tone with creative formatting, emojis, and personality. Make it memorable and show the human side of the developer.',
      technical: 'Focus heavily on technical details, architecture decisions, and complex problem-solving. Use technical language appropriate for senior developers.',
      minimalist: 'Keep it concise and to-the-point. Focus on key information without unnecessary elaboration. Clean, simple formatting.',
      academic: 'Emphasize research, publications, educational background, and theoretical contributions. Use formal academic language.'
    };
    return styles[style] || styles.professional;
  }

  /**
   * Get length instructions for different content sizes
   * @param {string} maxLength - Length preference
   * @returns {string} Length instructions
   */
  getLengthInstructions(maxLength) {
    const lengths = {
      short: 'Keep the README concise - approximately 200-400 words total.',
      medium: 'Aim for a medium-length README - approximately 400-800 words.',
      long: 'Create a comprehensive README - approximately 800-1200 words.',
      detailed: 'Generate an extensive, detailed README - approximately 1200+ words.'
    };
    return lengths[maxLength] || lengths.medium;
  }
}

module.exports = BaseAIProvider;