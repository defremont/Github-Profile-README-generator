// Import dependencies at the top level for better error handling
let Anthropic, axios;

try {
  Anthropic = require('@anthropic-ai/sdk');
  axios = require('axios');
} catch (error) {
  console.error('Failed to load required dependencies:', error);
}

module.exports = async function handler(req, res) {
  // Enable CORS and disable caching
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  
  // Prevent caching to ensure fresh data
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check if dependencies are loaded
  if (!Anthropic || !axios) {
    console.error('Required dependencies not available');
    return res.status(500).json({ error: 'Server configuration error: missing dependencies' });
  }

  try {
    const { 
      username, 
      style = 'professional', 
      maxLength = 'medium', 
      includeStats = true, 
      includeProjects = true, 
      includeTechnologies = true,
      anthropicApiKey,
      apiKey,
      provider = 'anthropic'
    } = req.body;

    // Enhanced validation
    if (!username || typeof username !== 'string' || username.trim().length === 0) {
      return res.status(400).json({ error: 'Valid username is required' });
    }

    // Accept either anthropicApiKey or apiKey (for backward compatibility)
    const effectiveApiKey = anthropicApiKey || apiKey;
    if (!effectiveApiKey || typeof effectiveApiKey !== 'string' || effectiveApiKey.trim().length === 0) {
      return res.status(400).json({ error: 'Valid API key is required' });
    }

    const token = req.headers.authorization?.replace('Bearer ', '');

    // Fetch GitHub profile data with better error handling
    const headers = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'GitHub-README-Generator/1.0'
    };

    if (token) {
      headers['Authorization'] = `token ${token}`;
    }

    let userResponse, reposResponse;
    
    try {
      [userResponse, reposResponse] = await Promise.all([
        axios.get(`https://api.github.com/users/${username.trim()}`, { 
          headers,
          timeout: 10000 // 10 second timeout
        }),
        axios.get(`https://api.github.com/users/${username.trim()}/repos?sort=updated&per_page=100`, { 
          headers,
          timeout: 10000 // 10 second timeout
        })
      ]);
    } catch (githubError) {
      console.error('GitHub API error:', githubError.message);
      
      if (githubError.response?.status === 404) {
        return res.status(404).json({ error: `GitHub user '${username}' not found` });
      }
      
      if (githubError.response?.status === 403) {
        return res.status(403).json({ 
          error: 'GitHub API rate limit exceeded or access denied. Please try again later.' 
        });
      }

      if (githubError.code === 'ECONNABORTED') {
        return res.status(408).json({ error: 'GitHub API request timeout. Please try again.' });
      }
      
      return res.status(500).json({ 
        error: 'Failed to fetch GitHub profile data. Please try again.' 
      });
    }

    const user = userResponse.data;
    const repositories = reposResponse.data || [];

    // Validate user data
    if (!user || !user.login) {
      return res.status(500).json({ error: 'Invalid user data received from GitHub' });
    }

    // Calculate statistics with proper error handling
    const stats = {
      totalRepos: Array.isArray(repositories) ? repositories.length : 0,
      totalStars: Array.isArray(repositories) ? repositories.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0) : 0,
      totalForks: Array.isArray(repositories) ? repositories.reduce((sum, repo) => sum + (repo.forks_count || 0), 0) : 0,
      languages: {}
    };

    // Count languages with null checks
    if (Array.isArray(repositories)) {
      repositories.forEach(repo => {
        if (repo && repo.language && typeof repo.language === 'string') {
          stats.languages[repo.language] = (stats.languages[repo.language] || 0) + 1;
        }
      });
    }

    const topLanguages = Object.entries(stats.languages)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10);

    const topRepos = Array.isArray(repositories) ? repositories
      .filter(repo => repo && (!repo.fork || (repo.stargazers_count && repo.stargazers_count > 0)))
      .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
      .slice(0, 8) : [];

    // Build prompt for Claude with safe data extraction
    const profileData = {
      name: user.name || username.trim(),
      username: user.login,
      bio: user.bio || null,
      location: user.location || null,
      company: user.company || null,
      blog: user.blog || null,
      followers: user.followers || 0,
      following: user.following || 0,
      publicRepos: user.public_repos || 0,
      stats,
      topLanguages,
      topRepos: topRepos.map(repo => ({
        name: repo.name || 'Unnamed',
        description: repo.description || 'No description',
        language: repo.language || 'Unknown',
        stars: repo.stargazers_count || 0,
        forks: repo.forks_count || 0,
        topics: Array.isArray(repo.topics) ? repo.topics : []
      }))
    };

    let prompt;
    try {
      prompt = buildReadmePrompt(profileData, {
        style,
        maxLength,
        includeStats,
        includeProjects,
        includeTechnologies
      });
    } catch (promptError) {
      console.error('Error building prompt:', promptError.message);
      return res.status(500).json({ error: 'Failed to prepare content for AI generation' });
    }

    // Call Claude API with better error handling
    let anthropic, message, readmeContent;
    
    try {
      anthropic = new Anthropic({ apiKey: effectiveApiKey.trim() });
      
      message = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      });

      if (!message || !message.content || !message.content[0] || !message.content[0].text) {
        throw new Error('Invalid response from AI service');
      }

      readmeContent = message.content[0].text;
    } catch (anthropicError) {
      console.error('Anthropic API error:', anthropicError.message);
      
      if (anthropicError.status === 401 || anthropicError.status === 403) {
        return res.status(401).json({ 
          error: 'Invalid Anthropic API key. Please check your API key and try again.' 
        });
      }
      
      if (anthropicError.status === 429) {
        return res.status(429).json({ 
          error: 'Anthropic API rate limit exceeded. Please try again later.' 
        });
      }
      
      if (anthropicError.status === 400) {
        return res.status(400).json({ 
          error: 'Invalid request to AI service. Please check your inputs.' 
        });
      }
      
      return res.status(500).json({ 
        error: 'Failed to generate README content. Please try again.' 
      });
    }

    // Ensure we have valid response data
    if (!readmeContent || typeof readmeContent !== 'string' || readmeContent.trim().length === 0) {
      return res.status(500).json({ error: 'Generated content is empty or invalid' });
    }

    res.json({
      content: readmeContent,
      metadata: {
        style,
        maxLength,
        tokensUsed: message.usage ? (message.usage.input_tokens + message.usage.output_tokens) : 0,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Unexpected error generating README:', error);
    
    // Handle any unexpected errors that weren't caught by specific handlers
    if (!res.headersSent) {
      res.status(500).json({ 
        error: 'An unexpected error occurred while generating the README. Please try again.' 
      });
    }
  }
}

function buildReadmePrompt(profileData, options) {
  const { style, maxLength, includeStats, includeProjects, includeTechnologies } = options;
  
  const lengthInstructions = {
    short: '200-400 words, concise and focused',
    medium: '400-800 words, balanced detail',
    long: '800-1200 words, comprehensive',
    detailed: '1200+ words, very detailed and thorough'
  };

  const styleInstructions = {
    professional: 'Corporate-friendly, formal tone, focus on skills and experience',
    creative: 'Personal and engaging, show personality, use emojis and creative formatting',
    technical: 'Focus on technical depth, architecture, and complex implementations',
    minimalist: 'Clean, concise, no unnecessary elements, focus on essentials',
    academic: 'Formal, research-oriented, emphasize education and publications'
  };

  // Validate inputs
  if (!profileData || !profileData.username) {
    throw new Error('Invalid profile data: missing username');
  }

  let prompt = `Create a professional GitHub profile README for ${profileData.name || profileData.username} (@${profileData.username}).

STYLE: ${styleInstructions[style]}
LENGTH: ${lengthInstructions[maxLength]}

Profile Information:
- Name: ${profileData.name || profileData.username}
- Username: ${profileData.username}
- Bio: ${profileData.bio || 'No bio provided'}
- Location: ${profileData.location || 'Not specified'}
- Company: ${profileData.company || 'Not specified'}
- Blog: ${profileData.blog || 'None'}
- Followers: ${profileData.followers}
- Public Repositories: ${profileData.publicRepos}
`;

  if (includeTechnologies && profileData.topLanguages.length > 0) {
    prompt += `\nTop Programming Languages:\n`;
    profileData.topLanguages.forEach(([lang, count]) => {
      prompt += `- ${lang}: ${count} repositories\n`;
    });
  }

  if (includeStats) {
    prompt += `\nGitHub Statistics:
- Total Repositories: ${profileData.stats.totalRepos}
- Total Stars Earned: ${profileData.stats.totalStars}
- Total Forks: ${profileData.stats.totalForks}
`;
  }

  if (includeProjects && profileData.topRepos.length > 0) {
    prompt += `\nTop Repositories:\n`;
    profileData.topRepos.forEach(repo => {
      prompt += `- ${repo.name}: ${repo.description || 'No description'} (${repo.language || 'Unknown'}, ⭐${repo.stars})\n`;
    });
  }

  prompt += `\nGenerate a complete GitHub profile README.md that:
1. Uses proper Markdown formatting
2. Is engaging and professional
3. Highlights key achievements and skills
4. Includes appropriate sections like About Me, Technologies, Projects (if requested)
5. Matches the requested style and length
6. Uses the actual data provided above

Return only the README content, no additional explanation.`;

  return prompt;
}