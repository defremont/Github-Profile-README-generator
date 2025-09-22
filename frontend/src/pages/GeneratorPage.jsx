import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  User, 
  Sparkles, 
  Download, 
  Copy, 
  RefreshCw, 
  Settings,
  Github,
  Star,
  GitFork,
  Calendar,
  MapPin,
  Building2,
  Eye,
  EyeOff
} from 'lucide-react';
import GitHubMarkdown from '../components/GitHubMarkdown';
import { useApp } from '../contexts/AppContext';
import { aiAPI, githubAPI, handleAPIError } from '../services/api';

const GeneratorPage = () => {
  const { username: urlUsername } = useParams();
  const navigate = useNavigate();
  const { 
    user, 
    currentProfile, 
    loadGithubProfile, 
    generatedContent, 
    setGeneratedContent,
    loading,
    githubToken,
    aiProvider,
    apiKeys,
    aiModel,
    settings,
    updateSettings,
    setGithubToken,
    addReadmeToHistory
  } = useApp();

  const [searchUsername, setSearchUsername] = useState(urlUsername || '');
  const [profileData, setProfileData] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState({});
  const [activeTab, setActiveTab] = useState('readme');
  const [showPreview, setShowPreview] = useState(true);
  const [generationOptions, setGenerationOptions] = useState({
    style: 'professional',
    maxLength: 'medium',
    includeStats: true,
    includeProjects: true,
    includeTechnologies: true,
    generationMode: 'new', // 'new' or 'improve'
  });
  
  const [showApiAlert, setShowApiAlert] = useState(false);

  const styles = [
    { value: 'professional', label: 'Professional', description: 'Corporate-friendly and polished' },
    { value: 'creative', label: 'Creative', description: 'Personal and engaging with personality' },
    { value: 'technical', label: 'Technical', description: 'Focus on technical depth and complexity' },
    { value: 'minimalist', label: 'Minimalist', description: 'Clean and concise presentation' },
    { value: 'academic', label: 'Academic', description: 'Formal and research-oriented' },
  ];

  const lengths = [
    { value: 'short', label: 'Short', description: '200-400 words' },
    { value: 'medium', label: 'Medium', description: '400-800 words' },
    { value: 'long', label: 'Long', description: '800-1200 words' },
    { value: 'detailed', label: 'Detailed', description: '1200+ words' },
  ];

  useEffect(() => {
    if (urlUsername) {
      handleUsernameSubmit(urlUsername);
    }
  }, [urlUsername]);

  const handleUsernameSubmit = async (usernameToSearch = searchUsername) => {
    if (!usernameToSearch.trim()) return;

    try {
      const result = await loadGithubProfile(usernameToSearch.trim(), {
        includePrivateRepos: settings.includePrivateRepos
      });
      if (result.success) {
        setProfileData(result.data);
        setSearchUsername(usernameToSearch.trim());
        if (urlUsername !== usernameToSearch.trim()) {
          navigate(`/generate/${usernameToSearch.trim()}`, { replace: true });
        }
      } else {
        console.error('Profile loading failed:', result.error);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  // Helper function to check if current AI provider is configured
  const isAiProviderConfigured = () => {
    return aiProvider && apiKeys && apiKeys[aiProvider] && typeof apiKeys[aiProvider] === 'string' && apiKeys[aiProvider].trim().length > 0;
  };

  const handleGenerateReadme = async () => {
    if (!profileData) return;
    
    if (!isAiProviderConfigured()) {
      setShowApiAlert(true);
      setGenerationProgress({ readme: { status: 'error', progress: 0, error: `${aiProvider} API key is required. Please configure it in Settings.` } });
      return;
    }

    setGenerating(true);
    setGenerationProgress({ readme: { status: 'generating', progress: 25 } });

    try {
      const response = await aiAPI.generateReadme({
        username: searchUsername,
        ...generationOptions,
        provider: aiProvider,
        apiKey: apiKeys[aiProvider],
        model: aiModel,
      });

      setGeneratedContent('readme', response.data);
      setGenerationProgress({ readme: { status: 'completed', progress: 100 } });
      setActiveTab('readme');
      
      // Save to history
      addReadmeToHistory({
        username: searchUsername,
        content: response.data.content,
        metadata: response.data.metadata,
      });
    } catch (error) {
      const errorMessage = handleAPIError(error);
      setGenerationProgress({ readme: { status: 'error', progress: 0, error: errorMessage } });
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (generatedContent.readme?.content) {
      navigator.clipboard.writeText(generatedContent.readme.content);
      // You could add a toast notification here
    }
  };

  const handleDownload = () => {
    if (generatedContent.readme?.content) {
      const blob = new Blob([generatedContent.readme.content], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${searchUsername}-README.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search Section */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <form onSubmit={(e) => { e.preventDefault(); handleUsernameSubmit(); }}>
                    <div className="flex">
                      <div className="flex-1 relative">
                        <Github className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="text"
                          value={searchUsername}
                          onChange={(e) => setSearchUsername(e.target.value)}
                          placeholder="Enter GitHub username..."
                          className="input pl-10"
                          disabled={loading}
                        />
                      </div>
                      <button
                        type="submit"
                        className="ml-3 btn-primary px-6"
                        disabled={loading || !searchUsername.trim()}
                      >
                        {loading ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          'Analyze Profile'
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
              
              {/* API Configuration Alert */}
              {!isAiProviderConfigured() && (
                <div className="border-t border-gray-200 pt-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-amber-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3 flex-1">
                        <h3 className="text-sm font-medium text-amber-800">
                          AI Provider Not Configured
                        </h3>
                        <div className="mt-2 text-sm text-amber-700">
                          <p>
                            You need to configure an AI provider in Settings before generating content.
                            {aiProvider ? ` Current provider: ${aiProvider}` : ' No provider selected.'}
                          </p>
                        </div>
                        <div className="mt-3">
                          <div className="-mx-2 -my-1.5 flex">
                            <Link
                              to="/settings"
                              className="bg-amber-50 px-2 py-1.5 rounded-md text-sm font-medium text-amber-800 hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-amber-50 focus:ring-amber-600"
                            >
                              Go to Settings
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* AI Model Display */}
              {isAiProviderConfigured() && (
                <div className="border-t border-gray-200 pt-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3 flex-1">
                        <h3 className="text-sm font-medium text-green-800">
                          AI Provider Configured
                        </h3>
                        <div className="mt-2 text-sm text-green-700">
                          <p>
                            Using <span className="font-medium capitalize">{aiProvider}</span> with model <span className="font-mono bg-green-100 px-1 rounded">{aiModel || 'default'}</span>
                          </p>
                        </div>
                        <div className="mt-3">
                          <div className="-mx-2 -my-1.5 flex">
                            <Link
                              to="/settings"
                              className="bg-green-50 px-2 py-1.5 rounded-md text-sm font-medium text-green-800 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-green-50 focus:ring-green-600"
                            >
                              Change Settings
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* GitHub Token Section */}
              {!githubToken && (
                <div className="border-t border-gray-200 pt-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3 flex-1">
                        <h3 className="text-sm font-medium text-blue-800">
                          Optional: GitHub Token
                        </h3>
                        <div className="mt-2 text-sm text-blue-700">
                          <p>
                            Add a GitHub token in Settings to analyze private repositories and avoid rate limits.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {user && (
                <div className="border-t border-gray-200 pt-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={settings.includePrivateRepos}
                      onChange={(e) => updateSettings({ includePrivateRepos: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      disabled={loading}
                    />
                    <span className="ml-2 text-sm text-gray-700">
                      Include private repositories in analysis
                    </span>
                    <span className="ml-2 text-xs text-gray-500">
                      (Only works when analyzing your own profile)
                    </span>
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar - Profile Info & Settings */}
          <div className="lg:col-span-4 space-y-6">
            {/* Profile Card */}
            {profileData && profileData.profile && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-start space-x-4 mb-6">
                  <img
                    src={profileData.profile.avatar_url}
                    alt={profileData.profile.login}
                    className="w-16 h-16 rounded-full border-2 border-gray-200"
                  />
                  <div className="flex-1 min-w-0">
                    <h2 className="text-xl font-bold text-gray-900 truncate">
                      {profileData.profile.name || profileData.profile.login}
                    </h2>
                    <p className="text-gray-600">@{profileData.profile.login}</p>
                    {profileData.profile.bio && (
                      <p className="text-sm text-gray-700 mt-2">{profileData.profile.bio}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  {profileData.profile.company && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Building2 className="w-4 h-4 mr-2" />
                      {profileData.profile.company}
                    </div>
                  )}
                  {profileData.profile.location && (
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-2" />
                      {profileData.profile.location}
                    </div>
                  )}
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    Joined {new Date(profileData.profile.created_at).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex space-x-4 mt-6 pt-6 border-t border-gray-200">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-900">
                      {profileData.analysisInfo?.totalPublicRepos + (profileData.analysisInfo?.totalPrivateRepos || 0)}
                    </div>
                    <div className="text-sm text-gray-600">
                      Repositories
                      {profileData.analysisInfo?.includePrivateRepos && (
                        <div className="text-xs text-green-600">
                          ({profileData.analysisInfo.totalPrivateRepos} private included)
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-900">
                      {profileData.profile.followers}
                    </div>
                    <div className="text-sm text-gray-600">Followers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-gray-900">
                      {profileData.stats.totalStars}
                    </div>
                    <div className="text-sm text-gray-600">Stars</div>
                  </div>
                </div>
                
                {profileData.analysisInfo && (
                  <div className="mt-4 space-y-3">
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="text-xs text-blue-800">
                        <strong>Analysis Scope:</strong> {profileData.analysisInfo.analysisScope === 'all' ? 'All repositories (public + private)' : 'Public repositories only'}
                        {profileData.analysisInfo.isOwnProfile && !profileData.analysisInfo.includePrivateRepos && (
                          <div className="mt-1 text-blue-600">
                            💡 Check "Include private repositories" above to analyze your private repos too!
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="p-3 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg">
                      <div className="text-xs text-purple-800">
                        <strong>Need deeper analysis?</strong> Want to analyze all your GitHub + GitLab repositories together?
                        <div className="mt-1">
                          <a 
                            href="https://gitfolio.dcoder.io" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-purple-600 hover:text-purple-700 font-medium underline"
                          >
                            Try GitFolio →
                          </a>
                          <span className="ml-1 text-purple-600">Complete portfolio analysis tool!</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Generation Options */}
            {profileData && profileData.profile && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Settings className="w-5 h-5 mr-2" />
                  Generation Options
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="label">Generation Mode</label>
                    <select
                      value={generationOptions.generationMode}
                      onChange={(e) => setGenerationOptions(prev => ({ ...prev, generationMode: e.target.value }))}
                      className="input"
                    >
                      <option value="new">Generate New README</option>
                      <option value="improve">Improve Existing README</option>
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      {generationOptions.generationMode === 'improve' 
                        ? 'Analyze and enhance your existing README.md file' 
                        : 'Create a completely new README from scratch'}
                    </p>
                  </div>

                  <div>
                    <label className="label">Style</label>
                    <select
                      value={generationOptions.style}
                      onChange={(e) => setGenerationOptions(prev => ({ ...prev, style: e.target.value }))}
                      className="input"
                    >
                      {styles.map(style => (
                        <option key={style.value} value={style.value}>
                          {style.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      {styles.find(s => s.value === generationOptions.style)?.description}
                    </p>
                  </div>

                  <div>
                    <label className="label">Length</label>
                    <select
                      value={generationOptions.maxLength}
                      onChange={(e) => setGenerationOptions(prev => ({ ...prev, maxLength: e.target.value }))}
                      className="input"
                    >
                      {lengths.map(length => (
                        <option key={length.value} value={length.value}>
                          {length.label}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      {lengths.find(l => l.value === generationOptions.maxLength)?.description}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={generationOptions.includeStats}
                        onChange={(e) => setGenerationOptions(prev => ({ ...prev, includeStats: e.target.checked }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Include Statistics</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={generationOptions.includeProjects}
                        onChange={(e) => setGenerationOptions(prev => ({ ...prev, includeProjects: e.target.checked }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Include Top Projects</span>
                    </label>

                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={generationOptions.includeTechnologies}
                        onChange={(e) => setGenerationOptions(prev => ({ ...prev, includeTechnologies: e.target.checked }))}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Include Technologies</span>
                    </label>
                  </div>

                  <button
                    onClick={handleGenerateReadme}
                    className={`w-full py-3 font-semibold rounded-lg transition-all duration-200 ${
                      !isAiProviderConfigured() 
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-300 shadow-none hover:bg-gray-200' 
                        : 'btn-ai'
                    }`}
                    disabled={generating || !isAiProviderConfigured()}
                  >
                    {generating ? (
                      <>
                        <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        {!isAiProviderConfigured() ? 'Configure AI Provider' : 'Generate GitHub Profile README'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-8">
            {generatedContent.readme ? (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                {/* Header */}
                <div className="border-b border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Generated README</h3>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setShowPreview(!showPreview)}
                        className="btn-secondary px-3 py-2"
                      >
                        {showPreview ? (
                          <>
                            <EyeOff className="w-4 h-4 mr-1" />
                            Raw
                          </>
                        ) : (
                          <>
                            <Eye className="w-4 h-4 mr-1" />
                            Preview
                          </>
                        )}
                      </button>
                      
                      <button
                        onClick={handleCopyToClipboard}
                        className="btn-secondary px-3 py-2"
                      >
                        <Copy className="w-4 h-4 mr-1" />
                        Copy
                      </button>
                      
                      <button
                        onClick={handleDownload}
                        className="btn-primary px-3 py-2"
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Download
                      </button>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  {showPreview ? (
                    <GitHubMarkdown>
                      {generatedContent.readme.content}
                    </GitHubMarkdown>
                  ) : (
                    <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-sm">
                      <code>{generatedContent.readme.content}</code>
                    </pre>
                  )}
                </div>

                {/* Footer */}
                <div className="border-t border-gray-200 p-4 bg-gray-50 rounded-b-lg">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div>
                      Generated with {generatedContent.readme.metadata?.style} style
                    </div>
                    <div>
                      {generatedContent.readme.metadata?.tokensUsed} tokens used
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                {profileData ? (
                  <div>
                    <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Ready to Generate
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Configure your options in the sidebar and click "Generate GitHub Profile README" to create your personalized GitHub profile.
                    </p>
                  </div>
                ) : (
                  <div>
                    <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Enter a GitHub Username
                    </h3>
                    <p className="text-gray-600">
                      Search for any GitHub user to analyze their profile and generate an AI-powered README.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneratorPage;