const axios = require('axios');

module.exports = async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const token = req.body?.token || req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(400).json({ error: 'Token required' });
    }

    // Try to fetch authenticated user to validate token
    const headers = {
      'Accept': 'application/vnd.github.v3+json',
      'Authorization': `token ${token}`,
      'User-Agent': 'GitHub-README-Generator/1.0'
    };
    
    const response = await axios.get('https://api.github.com/user', { headers });
    
    return res.status(200).json({
      valid: true,
      user: {
        login: response.data.login,
        name: response.data.name,
        avatar_url: response.data.avatar_url
      },
      scopes: response.headers['x-oauth-scopes']?.split(', ') || []
    });
  } catch (error) {
    console.error('Token validation failed:', error);
    
    if (error.response?.status === 401) {
      return res.status(401).json({ 
        valid: false, 
        error: 'Invalid or expired token' 
      });
    }

    return res.status(500).json({ 
      valid: false, 
      error: 'Token validation failed: ' + (error.message || 'Unknown error')
    });
  }
};