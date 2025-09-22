const axios = require('axios');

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

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get username from query parameter (set by vercel.json routing)
    const username = req.query.username;
    
    const includePrivate = req.query.includePrivate === 'true';
    const token = req.headers.authorization?.replace('Bearer ', '');

    console.log('Profile request details:', { 
      url: req.url, 
      username, 
      includePrivate, 
      hasToken: !!token 
    });

    if (!username || username.length < 1 || username.length > 39) {
      console.log('Invalid username:', username);
      return res.status(400).json({ error: 'Invalid username' });
    }

    const headers = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'GitHub-README-Generator/1.0'
    };

    if (token) {
      headers['Authorization'] = `token ${token}`;
    }

    // Check if this is the user's own profile
    let isOwnProfile = false;
    if (token) {
      try {
        const authUserResponse = await axios.get('https://api.github.com/user', { headers });
        isOwnProfile = authUserResponse.data.login.toLowerCase() === username.toLowerCase();
      } catch (error) {
        console.warn('Could not verify if analyzing own profile:', error.message);
      }
    }

    // Determine repository URL
    let reposUrl = `https://api.github.com/users/${username}/repos?sort=updated&per_page=100`;
    if (isOwnProfile && includePrivate) {
      reposUrl = `https://api.github.com/user/repos?sort=updated&per_page=100&visibility=all`;
    }

    // Fetch user profile and repositories
    const [userResponse, reposResponse] = await Promise.all([
      axios.get(`https://api.github.com/users/${username}`, { headers }),
      axios.get(reposUrl, { headers })
    ]);

    const user = userResponse.data;
    const repositories = reposResponse.data;

    // Calculate statistics
    const stats = {
      totalRepos: repositories.length,
      totalStars: repositories.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0),
      totalForks: repositories.reduce((sum, repo) => sum + (repo.forks_count || 0), 0),
      languages: {}
    };

    // Count languages
    repositories.forEach(repo => {
      if (repo.language) {
        stats.languages[repo.language] = (stats.languages[repo.language] || 0) + 1;
      }
    });

    const topLanguages = Object.entries(stats.languages)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([language, count]) => ({ language, count }));

    // Filter and sort repositories
    const topRepos = repositories
      .filter(repo => !repo.fork || repo.stargazers_count > 0)
      .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
      .slice(0, 10);

    // Match the backend response structure
    const result = {
      profile: user, // Return the full user object like the backend does
      repositories: repositories, // Return all repositories, not just top ones
      starredRepositories: [], // Empty for now, can be populated if needed
      organizations: [], // Empty for now, can be populated if needed
      recentActivity: [], // Empty for now, can be populated if needed
      stats: {
        totalRepositories: repositories.length,
        publicRepositories: repositories.filter(repo => !repo.private).length,
        privateRepositories: repositories.filter(repo => repo.private).length,
        totalStars: stats.totalStars,
        totalForks: stats.totalForks,
        languages: stats.languages,
        topLanguages: topLanguages.map(item => item.language),
        averageStarsPerRepo: repositories.length ? (stats.totalStars / repositories.length).toFixed(1) : 0,
        mostStarredRepo: repositories.reduce((max, repo) => 
          repo.stargazers_count > (max.stargazers_count || 0) ? repo : max, {}),
        mostForkedRepo: repositories.reduce((max, repo) => 
          repo.forks_count > (max.forks_count || 0) ? repo : max, {}),
        recentActivityScore: 0
      },
      analysisInfo: {
        isOwnProfile,
        includePrivateRepos: isOwnProfile && includePrivate,
        totalPrivateRepos: repositories.filter(repo => repo.private).length,
        totalPublicRepos: repositories.filter(repo => !repo.private).length,
        analysisScope: isOwnProfile && includePrivate ? 'all' : 'public'
      }
    };

    console.log('Profile data fetched successfully for:', username);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching GitHub profile:', {
      error: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    
    if (error.response?.status === 404) {
      return res.status(404).json({ error: 'User or repository not found' });
    }
    
    if (error.response?.status === 403) {
      return res.status(403).json({ 
        error: 'GitHub API rate limit exceeded or access denied' 
      });
    }

    return res.status(500).json({ error: 'Failed to fetch GitHub profile' });
  }
};