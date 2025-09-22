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
    // Return the supported AI providers
    const providers = [
      {
        id: 'anthropic',
        name: 'Anthropic Claude',
        description: 'Premium AI for professional formatting and structure. Excellent markdown output.',
        models: [
          'claude-sonnet-4-20250514',
          'claude-3-5-sonnet-20241022', 
          'claude-3-5-haiku-20241022'
        ],
        defaultModel: 'claude-sonnet-4-20250514'
      },
      {
        id: 'openai',
        name: 'OpenAI GPT',
        description: 'Versatile AI with strong technical writing capabilities.',
        models: [
          'gpt-4o',
          'gpt-4o-mini',
          'gpt-4-turbo'
        ],
        defaultModel: 'gpt-4o'
      },
      {
        id: 'gemini',
        name: 'Google Gemini',
        description: 'Fast and efficient AI with good creative capabilities.',
        models: [
          'gemini-1.5-pro',
          'gemini-1.5-flash'
        ],
        defaultModel: 'gemini-1.5-pro'
      }
    ];

    res.json({ providers });
  } catch (error) {
    console.error('Failed to get providers:', error);
    res.status(500).json({ error: 'Failed to get providers' });
  }
};