import React, { useState, useEffect } from 'react';
import { Settings, User, Shield, Database, Bot, Key } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { aiAPI, handleAPIError } from '../services/api';

const SettingsPage = () => {
  const { 
    user, 
    settings, 
    updateSettings, 
    logout, 
    aiProvider,
    apiKeys,
    aiModel,
    supportedProviders,
    githubToken,
    setAiProvider,
    setApiKey,
    setAiModel,
    setSupportedProviders,
    setGithubToken,
    validateAndSetToken
  } = useApp();

  const [tempApiKeys, setTempApiKeys] = useState(apiKeys || {});
  const [tempGithubToken, setTempGithubToken] = useState('');
  const [githubTokenValidating, setGithubTokenValidating] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load supported providers on component mount
  useEffect(() => {
    const loadProviders = async () => {
      try {
        setLoading(true);
        const response = await aiAPI.getSupportedProviders();
        setSupportedProviders(response.data.providers);
      } catch (error) {
        console.error('Failed to load providers:', handleAPIError(error));
        // Fallback to mock data if API fails
        const fallbackProviders = [
          {
            id: 'anthropic',
            name: 'Anthropic Claude',
            description: 'Premium AI for professional formatting and structure. Excellent markdown output.',
            models: ['claude-sonnet-4-20250514', 'claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022'],
            defaultModel: 'claude-sonnet-4-20250514'
          },
          {
            id: 'openai',
            name: 'OpenAI GPT',
            description: 'Versatile AI for creative and engaging content. Fast generation speeds.',
            models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-4'],
            defaultModel: 'gpt-4o'
          },
          {
            id: 'gemini',
            name: 'Google Gemini',
            description: 'Advanced AI for technical analysis and comprehensive project insights.',
            models: ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.0-pro'],
            defaultModel: 'gemini-1.5-pro'
          }
        ];
        setSupportedProviders(fallbackProviders);
      } finally {
        setLoading(false);
      }
    };

    if (!supportedProviders || supportedProviders.length === 0) {
      loadProviders();
    }
  }, [supportedProviders, setSupportedProviders]);

  // Sync tempApiKeys when apiKeys change
  useEffect(() => {
    setTempApiKeys(apiKeys || {});
  }, [apiKeys]);

  const handleSettingsChange = (key, value) => {
    updateSettings({ [key]: value });
  };

  const handleProviderChange = (providerId) => {
    setAiProvider(providerId);
    
    // Set default model for the provider
    const provider = supportedProviders.find(p => p.id === providerId);
    if (provider && (!aiModel || !provider.models.includes(aiModel))) {
      setAiModel(provider.defaultModel);
    }
  };

  const handleModelChange = (model) => {
    setAiModel(model);
  };

  const handleApiKeyChange = (provider, value) => {
    setTempApiKeys(prev => ({
      ...prev,
      [provider]: value
    }));
  };

  const saveApiKey = (provider) => {
    setApiKey(provider, tempApiKeys[provider]);
  };

  const getCurrentProvider = () => {
    return supportedProviders.find(p => p.id === aiProvider);
  };

  const validateApiKey = (provider, apiKey) => {
    if (!apiKey) return false;
    
    switch (provider) {
      case 'anthropic':
        return apiKey.startsWith('sk-ant-');
      case 'openai':
        return apiKey.startsWith('sk-');
      case 'gemini':
        return apiKey.length > 20;
      default:
        return apiKey.length > 0;
    }
  };

  const getApiKeyUrl = (provider) => {
    switch (provider) {
      case 'anthropic':
        return 'https://console.anthropic.com/settings/keys';
      case 'openai':
        return 'https://platform.openai.com/api-keys';
      case 'gemini':
        return 'https://aistudio.google.com/app/apikey';
      default:
        return '#';
    }
  };

  const getApiKeyInfo = (provider) => {
    switch (provider) {
      case 'anthropic':
        return 'Required format: sk-ant-... • Create at Anthropic Console with messaging permissions';
      case 'openai':
        return 'Required format: sk-... • Create at OpenAI Platform with API access permissions';
      case 'gemini':
        return 'API key from Google AI Studio • Ensure Generative AI API is enabled';
      default:
        return '';
    }
  };

  const validateGithubToken = (token) => {
    if (!token) return false;
    return token.startsWith('ghp_') || token.startsWith('github_pat_') || token.startsWith('gho_') || token.startsWith('ghu_') || token.startsWith('ghs_') || token.startsWith('ghr_');
  };

  const handleGithubTokenSave = async () => {
    if (!tempGithubToken || !validateGithubToken(tempGithubToken)) {
      return;
    }

    setGithubTokenValidating(true);
    try {
      const result = await validateAndSetToken(tempGithubToken);
      if (result.success) {
        setTempGithubToken('');
      } else {
        console.error('GitHub token validation failed:', result.error);
      }
    } catch (error) {
      console.error('GitHub token save failed:', error);
    } finally {
      setGithubTokenValidating(false);
    }
  };

  const handleGithubTokenRemove = () => {
    setGithubToken(null);
    setTempGithubToken('');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-2">
            Manage your account preferences and application settings.
          </p>
        </div>

        <div className="space-y-6">
          {/* GitHub API Settings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Database className="w-5 h-5 mr-2" />
                GitHub API
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Optional: Add a GitHub token to analyze private repositories and avoid rate limits
              </p>
            </div>
            
            <div className="p-6">
              {githubToken ? (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <h3 className="text-sm font-medium text-green-800">
                            GitHub Token Configured
                          </h3>
                          <div className="mt-1 text-sm text-green-700">
                            <p>Token is active and ready to use</p>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={handleGithubTokenRemove}
                        className="bg-red-100 text-red-800 px-3 py-1 rounded-md text-sm font-medium hover:bg-red-200 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3 flex-1">
                        <h3 className="text-sm font-medium text-blue-800">
                          GitHub Token Benefits
                        </h3>
                        <div className="mt-2 text-sm text-blue-700">
                          <ul className="list-disc list-inside space-y-1">
                            <li>Access private repositories for analysis</li>
                            <li>Higher API rate limits (5,000/hour vs 60/hour)</li>
                            <li>More detailed repository information</li>
                          </ul>
                        </div>
                        <div className="mt-3">
                          <a
                            href="https://github.com/settings/tokens"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-500 font-medium text-sm"
                          >
                            Create a GitHub token →
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      GitHub Personal Access Token
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="password"
                        value={tempGithubToken}
                        onChange={(e) => setTempGithubToken(e.target.value)}
                        placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                        className={`flex-1 px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                          tempGithubToken && !validateGithubToken(tempGithubToken)
                            ? 'border-red-300 bg-red-50'
                            : 'border-gray-300'
                        }`}
                      />
                      <button
                        onClick={handleGithubTokenSave}
                        disabled={!tempGithubToken || !validateGithubToken(tempGithubToken) || githubTokenValidating}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center"
                      >
                        {githubTokenValidating ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Validating...
                          </>
                        ) : (
                          'Save'
                        )}
                      </button>
                    </div>
                    {tempGithubToken && !validateGithubToken(tempGithubToken) && (
                      <p className="text-xs text-red-600 mt-1">
                        Invalid GitHub token format. Should start with ghp_, github_pat_, gho_, ghu_, ghs_, or ghr_
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Required scopes: <code className="bg-gray-100 px-1 rounded">repo</code> (for private repos), <code className="bg-gray-100 px-1 rounded">read:user</code>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* AI Provider Settings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Bot className="w-5 h-5 mr-2" />
                AI Engine Selection
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Choose from three industry-leading AI providers, each with distinct strengths for README generation
              </p>
            </div>
            
            <div className="p-6 space-y-6">
              {loading && (
                <div className="text-center py-4">
                  <div className="text-sm text-gray-500">Loading AI providers...</div>
                </div>
              )}
              
              {!loading && supportedProviders && supportedProviders.length === 0 && (
                <div className="text-center py-4">
                  <div className="text-sm text-red-600">Failed to load AI providers. Please refresh the page.</div>
                </div>
              )}

              {!loading && supportedProviders && supportedProviders.length > 0 && (
                <>
                  {/* Provider Selection */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Select AI Provider</h4>
                    <div className="space-y-3">
                      {supportedProviders.map((provider) => (
                    <label key={provider.id} className="flex items-start">
                      <input
                        type="radio"
                        name="aiProvider"
                        value={provider.id}
                        checked={aiProvider === provider.id}
                        onChange={(e) => handleProviderChange(e.target.value)}
                        className="text-blue-600 focus:ring-blue-500 mt-1"
                      />
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{provider.name}</div>
                        <div className="text-sm text-gray-500">{provider.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Model Selection */}
              {getCurrentProvider() && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Select Model</h4>
                  
                  {/* Model Quality Notice */}
                  {getCurrentProvider().id === 'anthropic' && (
                    <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <h5 className="text-sm font-medium text-blue-800">
                            Recommended: Claude Sonnet-4
                          </h5>
                          <div className="mt-1 text-sm text-blue-700">
                            <p>Claude Sonnet-4 delivers superior markdown formatting, professional structure, and natural language flow. Ideal for high-quality, polished README generation.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <select
                    value={aiModel || getCurrentProvider().defaultModel}
                    onChange={(e) => handleModelChange(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {getCurrentProvider().models.map((model) => (
                      <option key={model} value={model}>
                        {model}{model === 'claude-sonnet-4-20250514' ? ' (Recommended)' : ''}
                      </option>
                    ))}
                  </select>
                  
                  {getCurrentProvider().id !== 'anthropic' && (
                    <p className="text-xs text-gray-500 mt-1">
                      💡 For optimal markdown formatting and professional structure, consider Anthropic Claude
                    </p>
                  )}
                </div>
              )}

              {/* API Key Configuration */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                  <Key className="w-4 h-4 mr-2" />
                  API Keys
                </h4>
                <div className="space-y-4">
                  {supportedProviders.map((provider) => (
                    <div key={provider.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <label className="text-sm font-medium text-gray-700">
                            {provider.name} API Key
                          </label>
                          <a
                            href={getApiKeyUrl(provider.id)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-800 underline"
                            title={`Get ${provider.name} API key`}
                          >
                            Get API Key →
                          </a>
                        </div>
                        {apiKeys[provider.id] && (
                          <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                            Configured
                          </span>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <input
                          type="password"
                          value={tempApiKeys[provider.id] || ''}
                          onChange={(e) => handleApiKeyChange(provider.id, e.target.value)}
                          placeholder={`Enter your ${provider.name} API key`}
                          className={`flex-1 px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                            tempApiKeys[provider.id] && !validateApiKey(provider.id, tempApiKeys[provider.id])
                              ? 'border-red-300 bg-red-50'
                              : 'border-gray-300'
                          }`}
                        />
                        <button
                          onClick={() => saveApiKey(provider.id)}
                          disabled={!tempApiKeys[provider.id] || !validateApiKey(provider.id, tempApiKeys[provider.id])}
                          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                        >
                          Save
                        </button>
                      </div>
                      {tempApiKeys[provider.id] && !validateApiKey(provider.id, tempApiKeys[provider.id]) && (
                        <p className="text-xs text-red-600 mt-1">
                          Invalid API key format for {provider.name}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        {getApiKeyInfo(provider.id)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
                </>
              )}
            </div>
          </div>

          {/* Profile Settings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <User className="w-5 h-5 mr-2" />
                Profile
              </h2>
            </div>
            
            <div className="p-6">
              {user ? (
                <div className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <img
                      src={user.avatar_url}
                      alt={user.login}
                      className="w-16 h-16 rounded-full border-2 border-gray-200"
                    />
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">
                        {user.name || user.login}
                      </h3>
                      <p className="text-gray-600">@{user.login}</p>
                      {githubToken && (
                        <p className="text-sm text-green-600">GitHub token configured</p>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={logout}
                    className="btn-secondary"
                  >
                    Clear All Data
                  </button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-400 mb-4">
                    <User className="w-12 h-12 mx-auto" />
                  </div>
                  <p className="text-gray-500 mb-4">No GitHub account connected</p>
                  <p className="text-sm text-gray-400">
                    Add a GitHub token above to see your profile information here
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Privacy & Security
              </h2>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Include Private Repositories</h4>
                  <p className="text-sm text-gray-500">Allow AI to analyze your private repositories for better insights</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.includePrivateRepos}
                    onChange={(e) => handleSettingsChange('includePrivateRepos', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Auto-save Generated Content</h4>
                  <p className="text-sm text-gray-500">Automatically save generated GitHub Profile READMEs to local storage</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.autoSave}
                    onChange={(e) => handleSettingsChange('autoSave', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>

          {/* App Settings */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Application
              </h2>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Show Preview by Default</h4>
                  <p className="text-sm text-gray-500">Show markdown preview instead of raw text</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.showPreview}
                    onChange={(e) => handleSettingsChange('showPreview', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Data Management */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Database className="w-5 h-5 mr-2" />
                Data Management
              </h2>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Clear Generated Content</h4>
                  <p className="text-sm text-gray-500">Remove all cached generated GitHub Profile READMEs from local storage</p>
                </div>
                <button className="btn-secondary text-sm">
                  Clear Cache
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Export Data</h4>
                  <p className="text-sm text-gray-500">Download all your generated content and settings</p>
                </div>
                <button className="btn-secondary text-sm">
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-white rounded-lg shadow-sm border border-red-200">
            <div className="p-6 border-b border-red-200">
              <h2 className="text-lg font-semibold text-red-900">
                Danger Zone
              </h2>
            </div>
            
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-red-900">Reset All Settings</h4>
                  <p className="text-sm text-red-600">This will reset all settings to defaults and clear all data</p>
                </div>
                <button className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition-colors">
                  Reset All
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;