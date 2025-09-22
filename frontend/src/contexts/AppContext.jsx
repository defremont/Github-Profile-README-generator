import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { githubAPI, handleAPIError } from '../services/api';

// Initial state
const initialState = {
  user: null,
  githubToken: localStorage.getItem('github_token'),
  aiProvider: localStorage.getItem('ai_provider') || 'anthropic',
  apiKeys: {
    anthropic: localStorage.getItem('anthropic_api_key'),
    openai: localStorage.getItem('openai_api_key'),
    gemini: localStorage.getItem('gemini_api_key'),
  },
  aiModel: localStorage.getItem('ai_model') || '',
  supportedProviders: [],
  loading: false,
  error: null,
  currentProfile: null,
  generatedContent: {
    readme: null,
    projects: null,
    summary: null,
    skills: null,
    achievements: null,
  },
  generationProgress: {
    readme: { status: 'idle', progress: 0 },
    projects: { status: 'idle', progress: 0 },
    summary: { status: 'idle', progress: 0 },
    skills: { status: 'idle', progress: 0 },
    achievements: { status: 'idle', progress: 0 },
  },
  readmeHistory: JSON.parse(localStorage.getItem('readme_history') || '[]'),
  settings: {
    theme: localStorage.getItem('theme') || 'light',
    autoSave: localStorage.getItem('autoSave') === 'true' || localStorage.getItem('autoSave') === null,
    showPreview: localStorage.getItem('showPreview') === 'true' || localStorage.getItem('showPreview') === null,
    includePrivateRepos: localStorage.getItem('includePrivateRepos') === 'true',
  },
};

// Action types
const ActionTypes = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_USER: 'SET_USER',
  SET_GITHUB_TOKEN: 'SET_GITHUB_TOKEN',
  SET_AI_PROVIDER: 'SET_AI_PROVIDER',
  SET_API_KEY: 'SET_API_KEY',
  SET_AI_MODEL: 'SET_AI_MODEL',
  SET_SUPPORTED_PROVIDERS: 'SET_SUPPORTED_PROVIDERS',
  LOGOUT: 'LOGOUT',
  SET_CURRENT_PROFILE: 'SET_CURRENT_PROFILE',
  SET_GENERATED_CONTENT: 'SET_GENERATED_CONTENT',
  CLEAR_GENERATED_CONTENT: 'CLEAR_GENERATED_CONTENT',
  SET_GENERATION_PROGRESS: 'SET_GENERATION_PROGRESS',
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  ADD_README_TO_HISTORY: 'ADD_README_TO_HISTORY',
  REMOVE_README_FROM_HISTORY: 'REMOVE_README_FROM_HISTORY',
  CLEAR_README_HISTORY: 'CLEAR_README_HISTORY',
};

// Reducer function
const appReducer = (state, action) => {
  switch (action.type) {
    case ActionTypes.SET_LOADING:
      return { ...state, loading: action.payload };

    case ActionTypes.SET_ERROR:
      return { ...state, error: action.payload, loading: false };

    case ActionTypes.CLEAR_ERROR:
      return { ...state, error: null };

    case ActionTypes.SET_USER:
      return { ...state, user: action.payload };

    case ActionTypes.SET_GITHUB_TOKEN:
      return { ...state, githubToken: action.payload };

    case ActionTypes.SET_AI_PROVIDER:
      return { ...state, aiProvider: action.payload };

    case ActionTypes.SET_API_KEY:
      return {
        ...state,
        apiKeys: {
          ...state.apiKeys,
          [action.payload.provider]: action.payload.apiKey,
        },
      };

    case ActionTypes.SET_AI_MODEL:
      return { ...state, aiModel: action.payload };

    case ActionTypes.SET_SUPPORTED_PROVIDERS:
      return { ...state, supportedProviders: action.payload };

    case ActionTypes.LOGOUT:
      return {
        ...state,
        user: null,
        githubToken: null,
        apiKeys: {
          anthropic: null,
          openai: null,
          gemini: null,
        },
        currentProfile: null,
        generatedContent: initialState.generatedContent,
        generationProgress: initialState.generationProgress,
      };

    case ActionTypes.SET_CURRENT_PROFILE:
      return { ...state, currentProfile: action.payload };

    case ActionTypes.SET_GENERATED_CONTENT:
      return {
        ...state,
        generatedContent: {
          ...state.generatedContent,
          [action.payload.type]: action.payload.content,
        },
      };

    case ActionTypes.CLEAR_GENERATED_CONTENT:
      return {
        ...state,
        generatedContent: initialState.generatedContent,
        generationProgress: initialState.generationProgress,
      };

    case ActionTypes.SET_GENERATION_PROGRESS:
      return {
        ...state,
        generationProgress: {
          ...state.generationProgress,
          [action.payload.type]: action.payload.progress,
        },
      };

    case ActionTypes.UPDATE_SETTINGS:
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };

    case ActionTypes.ADD_README_TO_HISTORY:
      const newHistory = [action.payload, ...state.readmeHistory.slice(0, 49)]; // Keep max 50 items
      return {
        ...state,
        readmeHistory: newHistory,
      };

    case ActionTypes.REMOVE_README_FROM_HISTORY:
      return {
        ...state,
        readmeHistory: state.readmeHistory.filter(item => item.id !== action.payload),
      };

    case ActionTypes.CLEAR_README_HISTORY:
      return {
        ...state,
        readmeHistory: [],
      };

    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Actions
  const setLoading = (loading) => {
    dispatch({ type: ActionTypes.SET_LOADING, payload: loading });
  };

  const setError = (error) => {
    dispatch({ type: ActionTypes.SET_ERROR, payload: error });
  };

  const clearError = () => {
    dispatch({ type: ActionTypes.CLEAR_ERROR });
  };

  const setGithubToken = (token) => {
    if (token) {
      localStorage.setItem('github_token', token);
    } else {
      localStorage.removeItem('github_token');
    }
    dispatch({ type: ActionTypes.SET_GITHUB_TOKEN, payload: token });
  };

  const setAiProvider = (provider) => {
    if (provider) {
      localStorage.setItem('ai_provider', provider);
    } else {
      localStorage.removeItem('ai_provider');
    }
    dispatch({ type: ActionTypes.SET_AI_PROVIDER, payload: provider });
  };

  const setApiKey = (provider, apiKey) => {
    const storageKey = `${provider}_api_key`;
    if (apiKey) {
      localStorage.setItem(storageKey, apiKey);
    } else {
      localStorage.removeItem(storageKey);
    }
    dispatch({ type: ActionTypes.SET_API_KEY, payload: { provider, apiKey } });
  };

  const setAiModel = (model) => {
    if (model) {
      localStorage.setItem('ai_model', model);
    } else {
      localStorage.removeItem('ai_model');
    }
    dispatch({ type: ActionTypes.SET_AI_MODEL, payload: model });
  };

  const setSupportedProviders = (providers) => {
    dispatch({ type: ActionTypes.SET_SUPPORTED_PROVIDERS, payload: providers });
  };

  const logout = () => {
    localStorage.removeItem('github_token');
    localStorage.removeItem('anthropic_api_key');
    localStorage.removeItem('openai_api_key');
    localStorage.removeItem('gemini_api_key');
    localStorage.removeItem('ai_provider');
    localStorage.removeItem('ai_model');
    localStorage.removeItem('theme');
    localStorage.removeItem('autoSave');
    localStorage.removeItem('showPreview');
    localStorage.removeItem('includePrivateRepos');
    dispatch({ type: ActionTypes.LOGOUT });
  };

  const validateAndSetToken = async (token) => {
    try {
      setLoading(true);
      const response = await githubAPI.validateToken(token);
      
      if (response.data.valid) {
        setGithubToken(token);
        dispatch({ type: ActionTypes.SET_USER, payload: response.data.user });
        return { success: true, user: response.data.user };
      } else {
        return { success: false, error: response.data.error };
      }
    } catch (error) {
      const errorMessage = handleAPIError(error);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const loadGithubProfile = async (username, options = {}) => {
    try {
      setLoading(true);
      clearError();
      
      const { includePrivateRepos = false } = options;
      
      const response = await githubAPI.getProfile(username, {
        includePrivate: includePrivateRepos && !!state.githubToken,
        detailed: true,
      });
      dispatch({ type: ActionTypes.SET_CURRENT_PROFILE, payload: response.data });
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = handleAPIError(error);
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const setGeneratedContent = (type, content) => {
    dispatch({ 
      type: ActionTypes.SET_GENERATED_CONTENT, 
      payload: { type, content } 
    });
  };

  const clearGeneratedContent = () => {
    dispatch({ type: ActionTypes.CLEAR_GENERATED_CONTENT });
  };

  const setGenerationProgress = (type, progress) => {
    dispatch({
      type: ActionTypes.SET_GENERATION_PROGRESS,
      payload: { type, progress },
    });
  };

  const updateSettings = (newSettings) => {
    const updatedSettings = { ...state.settings, ...newSettings };
    
    // Persist all settings to localStorage
    Object.keys(newSettings).forEach(key => {
      if (newSettings[key] !== undefined) {
        localStorage.setItem(key, newSettings[key].toString());
      }
    });
    
    dispatch({ type: ActionTypes.UPDATE_SETTINGS, payload: newSettings });
  };

  const addReadmeToHistory = (readmeData) => {
    const historyItem = {
      id: Date.now().toString(),
      username: readmeData.username,
      content: readmeData.content,
      metadata: readmeData.metadata,
      createdAt: new Date().toISOString(),
      preview: readmeData.content.substring(0, 200) + '...',
    };
    
    dispatch({ type: ActionTypes.ADD_README_TO_HISTORY, payload: historyItem });
    
    // Persist to localStorage
    const newHistory = [historyItem, ...state.readmeHistory.slice(0, 49)];
    localStorage.setItem('readme_history', JSON.stringify(newHistory));
  };

  const removeReadmeFromHistory = (id) => {
    dispatch({ type: ActionTypes.REMOVE_README_FROM_HISTORY, payload: id });
    
    // Update localStorage
    const updatedHistory = state.readmeHistory.filter(item => item.id !== id);
    localStorage.setItem('readme_history', JSON.stringify(updatedHistory));
  };

  const clearReadmeHistory = () => {
    dispatch({ type: ActionTypes.CLEAR_README_HISTORY });
    localStorage.removeItem('readme_history');
  };

  // Initialize user on app start
  useEffect(() => {
    const initializeUser = async () => {
      const token = localStorage.getItem('github_token');
      if (token) {
        try {
          const response = await githubAPI.validateToken(token);
          if (response.data.valid) {
            dispatch({ type: ActionTypes.SET_USER, payload: response.data.user });
            dispatch({ type: ActionTypes.SET_GITHUB_TOKEN, payload: token });
          } else {
            localStorage.removeItem('github_token');
          }
        } catch (error) {
          console.warn('Token validation failed:', error);
          localStorage.removeItem('github_token');
        }
      }
    };

    initializeUser();
  }, []);

  const value = {
    // State
    ...state,
    
    // Actions
    setLoading,
    setError,
    clearError,
    setGithubToken,
    setAiProvider,
    setApiKey,
    setAiModel,
    setSupportedProviders,
    logout,
    validateAndSetToken,
    loadGithubProfile,
    setGeneratedContent,
    clearGeneratedContent,
    setGenerationProgress,
    updateSettings,
    addReadmeToHistory,
    removeReadmeFromHistory,
    clearReadmeHistory,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;