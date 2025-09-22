import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Github, Key, Shield, AlertCircle, CheckCircle, ExternalLink } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const AuthPage = () => {
  const [token, setToken] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState('');
  const [showTokenInput, setShowTokenInput] = useState(false);
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, validateAndSetToken } = useApp();

  useEffect(() => {
    if (user) {
      const returnTo = searchParams.get('returnTo') || '/generate';
      navigate(returnTo);
    }
  }, [user, navigate, searchParams]);

  const handleTokenSubmit = async (e) => {
    e.preventDefault();
    if (!token.trim()) {
      setError('Please enter a valid GitHub token');
      return;
    }

    setIsValidating(true);
    setError('');

    const result = await validateAndSetToken(token.trim());
    
    if (result.success) {
      const returnTo = searchParams.get('returnTo') || '/generate';
      navigate(returnTo);
    } else {
      setError(result.error);
    }
    
    setIsValidating(false);
  };

  const tokenPermissions = [
    { name: 'repo', description: 'Access to public and private repositories', required: false },
    { name: 'user', description: 'Access to user profile information', required: true },
    { name: 'read:user', description: 'Read user profile data', required: true },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="flex items-center justify-center w-16 h-16 bg-github-900 rounded-full">
              <Github className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Connect Your GitHub Account
          </h1>
          <p className="text-gray-600">
            Connect your GitHub account to generate personalized README profiles
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {!showTokenInput ? (
            <div className="space-y-6">
              {/* OAuth Flow (Placeholder) */}
              <div className="text-center">
                <button
                  onClick={() => {
                    // In a real implementation, this would redirect to GitHub OAuth
                    alert('GitHub OAuth integration would be implemented here. For now, please use a personal access token.');
                    setShowTokenInput(true);
                  }}
                  className="w-full btn-github py-3 text-base font-medium"
                  disabled={isValidating}
                >
                  <Github className="w-5 h-5 mr-2" />
                  Sign in with GitHub
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Or</span>
                </div>
              </div>

              <button
                onClick={() => setShowTokenInput(true)}
                className="w-full btn-secondary py-3 text-base font-medium"
              >
                <Key className="w-5 h-5 mr-2" />
                Use Personal Access Token
              </button>
            </div>
          ) : (
            <form onSubmit={handleTokenSubmit} className="space-y-4">
              <div>
                <label htmlFor="token" className="label">
                  GitHub Personal Access Token
                </label>
                <input
                  type="password"
                  id="token"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="input"
                  placeholder="ghp_xxxxxxxxxxxx"
                  disabled={isValidating}
                />
                <p className="mt-1 text-xs text-gray-500">
                  Your token is stored securely and only used to access GitHub's API
                </p>
              </div>

              {error && (
                <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <span className="text-sm text-red-700">{error}</span>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowTokenInput(false)}
                  className="flex-1 btn-secondary py-2"
                  disabled={isValidating}
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary py-2"
                  disabled={isValidating || !token.trim()}
                >
                  {isValidating ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    </div>
                  ) : (
                    'Connect'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Token Creation Guide */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Shield className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-blue-900 mb-2">
                How to create a GitHub Personal Access Token
              </h3>
              <ol className="text-xs text-blue-800 space-y-1 list-decimal list-inside">
                <li>Go to GitHub Settings → Developer settings → Personal access tokens</li>
                <li>Click "Generate new token (classic)"</li>
                <li>Give it a descriptive name like "GitHub Profile README Generator"</li>
                <li>Select the required scopes (see below)</li>
                <li>Copy the token and paste it above</li>
              </ol>
              <a
                href="https://github.com/settings/tokens"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center mt-2 text-xs text-blue-600 hover:text-blue-800"
              >
                Create token on GitHub
                <ExternalLink className="w-3 h-3 ml-1" />
              </a>
            </div>
          </div>
        </div>

        {/* Required Permissions */}
        <div className="mt-6 bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
            <Key className="w-4 h-4 mr-2" />
            Required Token Permissions
          </h3>
          <div className="space-y-2">
            {tokenPermissions.map((permission) => (
              <div key={permission.name} className="flex items-start space-x-2">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-mono text-gray-800">{permission.name}</span>
                  {permission.required && (
                    <span className="ml-2 badge badge-primary text-xs">Required</span>
                  )}
                  <p className="text-xs text-gray-600 mt-0.5">{permission.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            We only access the data necessary to generate your README and never store your token permanently. 
            Your privacy and security are our top priorities.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;