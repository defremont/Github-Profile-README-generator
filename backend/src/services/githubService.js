const axios = require('axios');
const logger = require('../utils/logger');
const RateLimitHelper = require('../utils/rateLimitHelper');

class GitHubService {
  constructor() {
    this.baseURL = 'https://api.github.com';
    this.graphqlURL = 'https://api.github.com/graphql';
  }

  /**
   * Get comprehensive user profile data
   */
  async getUserProfile(username, token = null, includePrivateRepos = false) {
    try {
      const headers = this.buildHeaders(token);
      
      // Determine if this is the authenticated user's own profile
      let isOwnProfile = false;
      if (token) {
        try {
          const authUserResponse = await axios.get(`${this.baseURL}/user`, { headers });
          isOwnProfile = authUserResponse.data.login.toLowerCase() === username.toLowerCase();
        } catch (error) {
          logger.warn('Could not verify if analyzing own profile:', error.message);
        }
      }
      
      // Adjust repository query based on whether it's own profile and settings
      let reposUrl = `${this.baseURL}/users/${username}/repos?sort=updated&per_page=100`;
      if (isOwnProfile && includePrivateRepos) {
        // Use /user/repos for authenticated user to get private repos
        reposUrl = `${this.baseURL}/user/repos?sort=updated&per_page=100&visibility=all`;
        logger.info('Including private repositories in analysis for authenticated user');
      }
      
      const [userResponse, reposResponse] = await Promise.all([
        axios.get(`${this.baseURL}/users/${username}`, { headers }),
        axios.get(reposUrl, { headers })
      ]);

      // Log rate limit information for monitoring
      RateLimitHelper.logRateLimit(userResponse, 'user profile');

      const user = userResponse.data;
      const repositories = reposResponse.data;

      // Get additional data
      const [starredRepos, organizations, events] = await Promise.all([
        this.getUserStarredRepos(username, token, 50),
        this.getUserOrganizations(username, token),
        this.getUserEvents(username, token, 100)
      ]);

      const stats = await this.calculateUserStats(repositories, events);
      
      return {
        profile: user,
        repositories: repositories,
        starredRepositories: starredRepos,
        organizations: organizations,
        recentActivity: events,
        stats: stats,
        analysisInfo: {
          isOwnProfile,
          includePrivateRepos: isOwnProfile && includePrivateRepos,
          totalPrivateRepos: repositories.filter(repo => repo.private).length,
          totalPublicRepos: repositories.filter(repo => !repo.private).length,
          analysisScope: isOwnProfile && includePrivateRepos ? 'all' : 'public'
        }
      };
    } catch (error) {
      logger.error('Error fetching user profile:', error.message);
      
      // Use the rate limit helper for better error messages
      const recommendation = RateLimitHelper.getRecommendedAction(error, !!token);
      throw new Error(recommendation.message);
    }
  }

  /**
   * Get detailed repository information including languages, contributors, and activity
   */
  async getRepositoryDetails(owner, repo, token = null) {
    try {
      const headers = this.buildHeaders(token);
      
      const [repoData, languages, contributors, commits, releases] = await Promise.all([
        axios.get(`${this.baseURL}/repos/${owner}/${repo}`, { headers }),
        axios.get(`${this.baseURL}/repos/${owner}/${repo}/languages`, { headers }).catch(() => ({ data: {} })),
        axios.get(`${this.baseURL}/repos/${owner}/${repo}/contributors?per_page=10`, { headers }).catch(() => ({ data: [] })),
        axios.get(`${this.baseURL}/repos/${owner}/${repo}/commits?per_page=10`, { headers }).catch(() => ({ data: [] })),
        axios.get(`${this.baseURL}/repos/${owner}/${repo}/releases?per_page=5`, { headers }).catch(() => ({ data: [] }))
      ]);

      return {
        ...repoData.data,
        languages: languages.data,
        contributors: contributors.data,
        recentCommits: commits.data,
        releases: releases.data,
        complexity: this.analyzeRepositoryComplexity(repoData.data, languages.data, commits.data)
      };
    } catch (error) {
      logger.error(`Error fetching repository details for ${owner}/${repo}:`, error.message);
      throw new Error(`Failed to fetch repository details: ${error.message}`);
    }
  }

  /**
   * Get user's starred repositories
   */
  async getUserStarredRepos(username, token = null, limit = 50) {
    try {
      const headers = this.buildHeaders(token);
      const response = await axios.get(
        `${this.baseURL}/users/${username}/starred?per_page=${limit}&sort=updated`,
        { headers }
      );
      return response.data;
    } catch (error) {
      logger.warn(`Could not fetch starred repos for ${username}:`, error.message);
      return [];
    }
  }

  /**
   * Get user's organizations
   */
  async getUserOrganizations(username, token = null) {
    try {
      const headers = this.buildHeaders(token);
      const response = await axios.get(`${this.baseURL}/users/${username}/orgs`, { headers });
      return response.data;
    } catch (error) {
      logger.warn(`Could not fetch organizations for ${username}:`, error.message);
      return [];
    }
  }

  /**
   * Get user's recent activity events
   */
  async getUserEvents(username, token = null, limit = 100) {
    try {
      const headers = this.buildHeaders(token);
      const response = await axios.get(
        `${this.baseURL}/users/${username}/events/public?per_page=${limit}`,
        { headers }
      );
      return response.data;
    } catch (error) {
      logger.warn(`Could not fetch events for ${username}:`, error.message);
      return [];
    }
  }

  /**
   * Use GraphQL to get comprehensive contribution data
   */
  async getUserContributions(username, token) {
    if (!token) {
      throw new Error('GitHub token required for contribution data');
    }

    const query = `
      query($username: String!) {
        user(login: $username) {
          contributionsCollection {
            totalCommitContributions
            totalIssueContributions
            totalPullRequestContributions
            totalPullRequestReviewContributions
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  contributionCount
                  date
                }
              }
            }
          }
          repositoriesContributedTo(first: 100, contributionTypes: [COMMIT, ISSUE, PULL_REQUEST, REPOSITORY]) {
            totalCount
            nodes {
              name
              owner {
                login
              }
              primaryLanguage {
                name
              }
              stargazerCount
            }
          }
          pullRequests(first: 100, states: [MERGED]) {
            totalCount
            nodes {
              title
              repository {
                name
                owner {
                  login
                }
              }
              createdAt
              mergedAt
            }
          }
        }
      }
    `;

    try {
      const response = await axios.post(
        this.graphqlURL,
        { query, variables: { username } },
        { headers: this.buildHeaders(token) }
      );

      if (response.data.errors) {
        throw new Error(`GraphQL errors: ${JSON.stringify(response.data.errors)}`);
      }

      return response.data.data.user;
    } catch (error) {
      logger.error('Error fetching contribution data:', error.message);
      throw new Error(`Failed to fetch contribution data: ${error.message}`);
    }
  }

  /**
   * Calculate comprehensive user statistics
   */
  async calculateUserStats(repositories, events) {
    const languages = {};
    let totalStars = 0;
    let totalForks = 0;
    let totalCommits = 0;
    
    // Analyze repositories
    repositories.forEach(repo => {
      if (repo.language) {
        languages[repo.language] = (languages[repo.language] || 0) + 1;
      }
      totalStars += repo.stargazers_count || 0;
      totalForks += repo.forks_count || 0;
    });

    // Analyze activity patterns from events
    const activityPatterns = this.analyzeActivityPatterns(events);
    
    // Calculate repository categories
    const repoCategories = this.categorizeRepositories(repositories);

    return {
      totalRepositories: repositories.length,
      publicRepositories: repositories.filter(repo => !repo.private).length,
      privateRepositories: repositories.filter(repo => repo.private).length,
      totalStars,
      totalForks,
      languages: this.sortLanguagesByUsage(languages),
      topLanguages: Object.keys(languages).slice(0, 5),
      activityPatterns,
      repositoryCategories: repoCategories,
      averageStarsPerRepo: repositories.length ? (totalStars / repositories.length).toFixed(1) : 0,
      mostStarredRepo: repositories.reduce((max, repo) => 
        repo.stargazers_count > (max.stargazers_count || 0) ? repo : max, {}),
      mostForkedRepo: repositories.reduce((max, repo) => 
        repo.forks_count > (max.forks_count || 0) ? repo : max, {}),
      recentActivityScore: this.calculateActivityScore(events)
    };
  }

  /**
   * Analyze repository complexity for AI insights
   */
  analyzeRepositoryComplexity(repo, languages, commits) {
    const languageCount = Object.keys(languages).length;
    const primaryLanguage = Object.keys(languages)[0];
    const commitCount = commits.length;
    const hasDocumentation = repo.description && repo.description.length > 20;
    const hasReleases = repo.has_pages || repo.has_wiki;
    
    let complexityScore = 0;
    
    // Language diversity
    if (languageCount > 3) complexityScore += 2;
    else if (languageCount > 1) complexityScore += 1;
    
    // Repository size and activity
    if (repo.size > 10000) complexityScore += 2;
    else if (repo.size > 1000) complexityScore += 1;
    
    // Community engagement
    if (repo.stargazers_count > 100) complexityScore += 2;
    else if (repo.stargazers_count > 10) complexityScore += 1;
    
    // Documentation and organization
    if (hasDocumentation) complexityScore += 1;
    if (hasReleases) complexityScore += 1;
    
    return {
      score: complexityScore,
      level: complexityScore > 6 ? 'advanced' : complexityScore > 3 ? 'intermediate' : 'basic',
      factors: {
        languageDiversity: languageCount,
        primaryLanguage,
        repositorySize: repo.size,
        communityEngagement: repo.stargazers_count,
        hasDocumentation,
        hasReleases
      }
    };
  }

  /**
   * Analyze user activity patterns for AI insights
   */
  analyzeActivityPatterns(events) {
    const eventTypes = {};
    const timePatterns = {};
    
    events.forEach(event => {
      // Count event types
      eventTypes[event.type] = (eventTypes[event.type] || 0) + 1;
      
      // Analyze timing patterns
      const date = new Date(event.created_at);
      const hour = date.getHours();
      const dayOfWeek = date.getDay();
      
      timePatterns[hour] = (timePatterns[hour] || 0) + 1;
    });

    return {
      eventTypes,
      mostActiveHour: Object.keys(timePatterns).reduce((a, b) => 
        timePatterns[a] > timePatterns[b] ? a : b, 0),
      activityFrequency: events.length,
      developmentStyle: this.inferDevelopmentStyle(eventTypes)
    };
  }

  /**
   * Categorize repositories for better AI analysis
   */
  categorizeRepositories(repositories) {
    const categories = {
      web: 0,
      mobile: 0,
      dataScience: 0,
      devTools: 0,
      games: 0,
      libraries: 0,
      personal: 0,
      forks: 0
    };

    repositories.forEach(repo => {
      if (repo.fork) {
        categories.forks++;
        return;
      }

      const name = repo.name.toLowerCase();
      const description = (repo.description || '').toLowerCase();
      const language = (repo.language || '').toLowerCase();

      // Web development
      if (language.includes('javascript') || language.includes('typescript') || 
          language.includes('html') || language.includes('css') ||
          description.includes('web') || description.includes('react') || 
          description.includes('vue') || description.includes('angular')) {
        categories.web++;
      }
      // Mobile development
      else if (language.includes('swift') || language.includes('kotlin') || 
               language.includes('dart') || description.includes('mobile') ||
               description.includes('ios') || description.includes('android')) {
        categories.mobile++;
      }
      // Data science
      else if (language.includes('python') || language.includes('r') || 
               language.includes('jupyter') || description.includes('data') ||
               description.includes('machine learning') || description.includes('ai')) {
        categories.dataScience++;
      }
      // Development tools
      else if (description.includes('tool') || description.includes('cli') ||
               description.includes('build') || description.includes('deploy')) {
        categories.devTools++;
      }
      // Games
      else if (description.includes('game') || language.includes('unity') ||
               language.includes('unreal')) {
        categories.games++;
      }
      // Libraries/frameworks
      else if (description.includes('library') || description.includes('framework') ||
               description.includes('package')) {
        categories.libraries++;
      }
      // Personal projects
      else {
        categories.personal++;
      }
    });

    return categories;
  }

  /**
   * Infer development style from activity patterns
   */
  inferDevelopmentStyle(eventTypes) {
    const pushEvents = eventTypes.PushEvent || 0;
    const prEvents = eventTypes.PullRequestEvent || 0;
    const issueEvents = eventTypes.IssuesEvent || 0;
    const forkEvents = eventTypes.ForkEvent || 0;

    if (prEvents > pushEvents) {
      return 'collaborative';
    } else if (issueEvents > pushEvents) {
      return 'community-focused';
    } else if (forkEvents > 0) {
      return 'open-source-contributor';
    } else {
      return 'independent';
    }
  }

  /**
   * Calculate activity score for recent engagement
   */
  calculateActivityScore(events) {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const recentEvents = events.filter(event => 
      new Date(event.created_at) > thirtyDaysAgo
    );

    return Math.min(recentEvents.length * 2, 100); // Cap at 100
  }

  /**
   * Sort languages by usage frequency
   */
  sortLanguagesByUsage(languages) {
    return Object.entries(languages)
      .sort(([,a], [,b]) => b - a)
      .reduce((r, [k, v]) => ({ ...r, [k]: v }), {});
  }

  /**
   * Build request headers with optional authentication
   */
  buildHeaders(token = null) {
    const headers = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'GitHub-README-Generator/1.0'
    };

    if (token) {
      headers['Authorization'] = `token ${token}`;
      logger.info('Using GitHub token for authentication', { 
        tokenLength: token.length,
        tokenPrefix: token.substring(0, 8) + '...'
      });
    } else {
      logger.warn('No GitHub token provided - requests will be rate limited (60/hour). Consider providing a token for better reliability.');
    }

    return headers;
  }

  /**
   * Get existing README.md from user's profile repository
   */
  async getExistingReadme(username, token = null) {
    try {
      const headers = this.buildHeaders(token);
      
      // Try to fetch README.md from the user's profile repository (username/username)
      const response = await axios.get(
        `${this.baseURL}/repos/${username}/${username}/contents/README.md`,
        { headers }
      );
      
      // Decode base64 content
      const readmeContent = Buffer.from(response.data.content, 'base64').toString('utf-8');
      
      logger.info(`Found existing README for ${username}`, {
        size: response.data.size,
        contentLength: readmeContent.length
      });
      
      return {
        exists: true,
        content: readmeContent,
        sha: response.data.sha,
        size: response.data.size,
        lastModified: response.data.download_url
      };
    } catch (error) {
      if (error.response?.status === 404) {
        logger.info(`No existing README found for ${username}`);
        return {
          exists: false,
          content: null,
          reason: 'No profile repository or README.md found'
        };
      }
      
      logger.warn(`Could not fetch README for ${username}:`, error.message);
      return {
        exists: false,
        content: null,
        reason: error.message
      };
    }
  }

  /**
   * Check rate limit status
   */
  async checkRateLimit(token = null) {
    try {
      const headers = this.buildHeaders(token);
      const response = await axios.get(`${this.baseURL}/rate_limit`, { headers });
      return response.data;
    } catch (error) {
      logger.error('Error checking rate limit:', error.message);
      throw error;
    }
  }
}

module.exports = GitHubService;