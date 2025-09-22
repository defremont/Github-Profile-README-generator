import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Clock,
  User,
  Download,
  Copy,
  Eye,
  Trash2,
  RefreshCw,
  AlertCircle,
  Search,
  Filter,
  MoreVertical
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import GitHubMarkdown from '../components/GitHubMarkdown';

const ReadmeHistoryPage = () => {
  const navigate = useNavigate();
  const { readmeHistory, removeReadmeFromHistory, clearReadmeHistory } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReadme, setSelectedReadme] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  const filteredAndSortedHistory = readmeHistory
    .filter(item => 
      item.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.content.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'username':
          return a.username.localeCompare(b.username);
        default:
          return 0;
      }
    });

  const handleCopyToClipboard = (content) => {
    navigator.clipboard.writeText(content);
  };

  const handleDownload = (item) => {
    const blob = new Blob([item.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.username}-README-${new Date(item.createdAt).toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleViewReadme = (item) => {
    setSelectedReadme(item);
    setShowPreview(true);
  };

  const handleDeleteReadme = (id) => {
    if (window.confirm('Are you sure you want to delete this README from history?')) {
      removeReadmeFromHistory(id);
      if (selectedReadme && selectedReadme.id === id) {
        setSelectedReadme(null);
        setShowPreview(false);
      }
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all README history? This action cannot be undone.')) {
      clearReadmeHistory();
      setSelectedReadme(null);
      setShowPreview(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getStyleBadgeColor = (style) => {
    const colors = {
      professional: 'bg-blue-100 text-blue-800',
      creative: 'bg-purple-100 text-purple-800',
      technical: 'bg-green-100 text-green-800',
      minimalist: 'bg-gray-100 text-gray-800',
      academic: 'bg-yellow-100 text-yellow-800',
    };
    return colors[style] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">README History</h1>
              <p className="text-gray-600">View and manage your generated READMEs</p>
            </div>
            <div className="mt-4 sm:mt-0 flex items-center space-x-3">
              <span className="text-sm text-gray-500">
                {readmeHistory.length} total READMEs
              </span>
              {readmeHistory.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="btn-secondary text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Clear All
                </button>
              )}
            </div>
          </div>
        </div>

        {readmeHistory.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
              <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No READMEs Generated Yet</h3>
              <p className="text-gray-600 mb-6">
                Start generating READMEs to see them listed here.
              </p>
              <button
                onClick={() => navigate('/generate')}
                className="btn-primary px-6 py-3"
              >
                Generate Your First README
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Sidebar - Search and Filters */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Search & Filter</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="label">Search</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by username or content..."
                        className="input pl-9"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="label">Sort by</label>
                    <div className="relative">
                      <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="input pl-9"
                      >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="username">Username A-Z</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* README List */}
              <div className="space-y-4">
                {filteredAndSortedHistory.map((item) => (
                  <div
                    key={item.id}
                    className={`bg-white rounded-lg border-2 p-4 cursor-pointer transition-all duration-200 ${
                      selectedReadme?.id === item.id
                        ? 'border-primary-500 shadow-md'
                        : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                    }`}
                    onClick={() => handleViewReadme(item)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-gray-900">{item.username}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        {item.metadata?.style && (
                          <span className={`badge text-xs ${getStyleBadgeColor(item.metadata.style)}`}>
                            {item.metadata.style}
                          </span>
                        )}
                        <div className="relative group">
                          <button className="text-gray-400 hover:text-gray-600 p-1">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          <div className="absolute right-0 top-6 bg-white rounded-lg shadow-lg border border-gray-200 py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyToClipboard(item.content);
                              }}
                              className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload(item);
                              }}
                              className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                              <Download className="w-3 h-3" />
                              <span>Download</span>
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteReadme(item.id);
                              }}
                              className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3 line-clamp-3">
                      {item.preview}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatDate(item.createdAt)}</span>
                      </div>
                      {item.metadata?.tokensUsed && (
                        <span>{item.metadata.tokensUsed} tokens</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Main Content - Preview */}
            <div className="lg:col-span-8">
              {selectedReadme ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                  {/* Header */}
                  <div className="border-b border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                          README for {selectedReadme.username}
                        </h2>
                        <p className="text-sm text-gray-600">
                          Generated on {formatDate(selectedReadme.createdAt)}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleCopyToClipboard(selectedReadme.content)}
                          className="btn-secondary px-3 py-2"
                        >
                          <Copy className="w-4 h-4 mr-1" />
                          Copy
                        </button>
                        
                        <button
                          onClick={() => handleDownload(selectedReadme)}
                          className="btn-primary px-3 py-2"
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Download
                        </button>
                      </div>
                    </div>

                    {selectedReadme.metadata && (
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className={`badge ${getStyleBadgeColor(selectedReadme.metadata.style)}`}>
                          {selectedReadme.metadata.style}
                        </span>
                        {selectedReadme.metadata.tokensUsed && (
                          <span>{selectedReadme.metadata.tokensUsed} tokens used</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <GitHubMarkdown>
                      {selectedReadme.content}
                    </GitHubMarkdown>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                  <Eye className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Select a README to Preview
                  </h3>
                  <p className="text-gray-600">
                    Click on any README from the list to view its content.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReadmeHistoryPage;