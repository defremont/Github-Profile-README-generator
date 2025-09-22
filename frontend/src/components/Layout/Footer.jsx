import React from 'react';
import { Github, Heart, Zap, ExternalLink } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                AI GitHub Profile README Generator
              </h3>
            </div>
            <p className="text-gray-600 mb-4 max-w-md">
              Transform your GitHub profile with multi-AI powered README generation. Choose from Anthropic Claude, OpenAI GPT, or Google Gemini to 
              create compelling, professional profiles that showcase your skills and achievements.
            </p>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span>Created by</span>
              <a 
                href="https://dcoder.io" 
                target="_blank" 
                rel="noopener noreferrer"
                className="font-semibold text-purple-600 hover:text-purple-700 transition-colors duration-200"
              >
                dcoder.io
              </a>
              <span>•</span>
              <span>Made with</span>
              <Heart className="w-4 h-4 text-red-500" />
              <span>for developers</span>
            </div>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
              Features
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <span className="text-gray-600">AI-powered content generation</span>
              </li>
              <li>
                <span className="text-gray-600">Multiple style templates</span>
              </li>
              <li>
                <span className="text-gray-600">GitHub API integration</span>
              </li>
              <li>
                <span className="text-gray-600">Real-time preview</span>
              </li>
              <li>
                <span className="text-gray-600">Export & customization</span>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
              More Tools
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="https://gitfolio.dcoder.io"
                  className="text-gray-600 hover:text-primary-600 transition-colors duration-200 flex items-center"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitFolio - Analyze All Repos
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </li>
              <li>
                <a
                  href="https://dcoder.io"
                  className="text-gray-600 hover:text-primary-600 transition-colors duration-200 flex items-center"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  dcoder.io
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/defremont/AI-GitHub-README-Generator"
                  className="text-gray-600 hover:text-primary-600 transition-colors duration-200 flex items-center"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Source Code
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/defremont/AI-GitHub-README-Generator/issues"
                  className="text-gray-600 hover:text-primary-600 transition-colors duration-200 flex items-center"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Report Issues
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/defremont/AI-GitHub-README-Generator/discussions"
                  className="text-gray-600 hover:text-primary-600 transition-colors duration-200 flex items-center"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Discussions
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom section */}
        <div className="mt-8 pt-8 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center">
          <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4">
            <p className="text-sm text-gray-500">
              © 2024 AI GitHub Profile README Generator by 
              <a 
                href="https://dcoder.io" 
                target="_blank" 
                rel="noopener noreferrer"
                className="ml-1 font-semibold text-purple-600 hover:text-purple-700 transition-colors duration-200"
              >
                dcoder.io
              </a>
            </p>
            <span className="text-sm text-gray-400">•</span>
            <p className="text-sm text-gray-500">MIT License</p>
          </div>
          
          <div className="flex items-center space-x-6 mt-4 sm:mt-0">
            <a
              href="https://github.com/defremont/AI-GitHub-README-Generator"
              className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github className="w-5 h-5" />
            </a>
            <div className="flex items-center space-x-1 text-xs text-gray-500">
              <span>Powered by</span>
              <span className="font-semibold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                Multi-AI Platform
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;