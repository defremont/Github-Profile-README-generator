/**
 * Simple test script to verify AI provider integrations
 * Run with: node test-providers.js
 */

const AIProviderFactory = require('./src/services/AIProviderFactory');
const AnthropicProvider = require('./src/services/providers/AnthropicProvider');
const OpenAIProvider = require('./src/services/providers/OpenAIProvider');
const GeminiProvider = require('./src/services/providers/GeminiProvider');

// Mock GitHub data for testing
const mockGithubData = {
  profile: {
    login: 'testuser',
    name: 'Test User',
    bio: 'A test developer',
    location: 'Test City',
    company: 'Test Corp',
    public_repos: 25,
    followers: 100,
    following: 50,
    created_at: '2020-01-01T00:00:00Z'
  },
  repositories: [
    {
      name: 'awesome-project',
      description: 'An awesome test project',
      language: 'JavaScript',
      stargazers_count: 50,
      forks_count: 10,
      size: 1024,
      updated_at: '2024-01-01T00:00:00Z',
      topics: ['javascript', 'web'],
      complexity: { level: 'intermediate', score: 75 }
    },
    {
      name: 'cool-library',
      description: 'A cool utility library',
      language: 'Python',
      stargazers_count: 25,
      forks_count: 5,
      size: 512,
      updated_at: '2023-12-01T00:00:00Z',
      topics: ['python', 'library'],
      complexity: { level: 'basic', score: 40 }
    }
  ],
  stats: {
    totalStars: 75,
    totalForks: 15,
    totalRepositories: 25,
    publicRepositories: 25,
    averageStarsPerRepo: 3,
    topLanguages: ['JavaScript', 'Python', 'TypeScript'],
    languages: { 'JavaScript': 40, 'Python': 35, 'TypeScript': 25 },
    repositoryCategories: { 'web': 10, 'library': 8, 'tool': 7 },
    mostStarredRepo: { name: 'awesome-project', stargazers_count: 50 },
    recentActivityScore: 85,
    activityPatterns: {
      developmentStyle: 'full-stack',
      mostActiveHour: 14,
      eventTypes: { 'push': 150, 'create': 25, 'star': 30 }
    }
  },
  organizations: [
    { login: 'test-org' }
  ],
  recentActivity: [
    { type: 'push', repo: 'awesome-project', date: '2024-01-15' }
  ]
};

async function testProviderFactory() {
  console.log('🧪 Testing AI Provider Factory...\n');

  // Test getting supported providers
  console.log('📋 Supported Providers:');
  const providers = AIProviderFactory.getSupportedProviders();
  providers.forEach(provider => {
    console.log(`  - ${provider.name}: ${provider.description}`);
    console.log(`    Models: ${provider.models.join(', ')}`);
    console.log(`    Default: ${provider.defaultModel}\n`);
  });

  // Test provider validation
  console.log('✅ Provider Validation Tests:');
  console.log(`  Anthropic supported: ${AIProviderFactory.isProviderSupported('anthropic')}`);
  console.log(`  OpenAI supported: ${AIProviderFactory.isProviderSupported('openai')}`);
  console.log(`  Gemini supported: ${AIProviderFactory.isProviderSupported('gemini')}`);
  console.log(`  Invalid provider: ${AIProviderFactory.isProviderSupported('invalid')}`);

  // Test model validation
  console.log('\n📝 Model Validation Tests:');
  console.log(`  Anthropic + Claude Sonnet: ${AIProviderFactory.isModelSupported('anthropic', 'claude-sonnet-4-20250514')}`);
  console.log(`  OpenAI + GPT-4: ${AIProviderFactory.isModelSupported('openai', 'gpt-4o')}`);
  console.log(`  Gemini + Gemini Pro: ${AIProviderFactory.isModelSupported('gemini', 'gemini-1.5-pro')}`);
  console.log(`  Invalid combination: ${AIProviderFactory.isModelSupported('anthropic', 'gpt-4')}`);

  // Test API key validation
  console.log('\n🔑 API Key Format Validation:');
  console.log(`  Anthropic key format: ${AIProviderFactory.validateApiKeyFormat('anthropic', 'sk-ant-test123')}`);
  console.log(`  OpenAI key format: ${AIProviderFactory.validateApiKeyFormat('openai', 'sk-test123')}`);
  console.log(`  Gemini key format: ${AIProviderFactory.validateApiKeyFormat('gemini', 'AIzaSyDtest123456789012')}`);
  console.log(`  Invalid key format: ${AIProviderFactory.validateApiKeyFormat('anthropic', 'invalid-key')}`);
}

async function testProviderCreation() {
  console.log('\n🏗️  Testing Provider Creation...\n');

  const testCases = [
    {
      name: 'Anthropic Provider',
      provider: 'anthropic',
      apiKey: 'sk-ant-test123456789',
      config: { model: 'claude-sonnet-4-20250514' }
    },
    {
      name: 'OpenAI Provider',
      provider: 'openai',
      apiKey: 'sk-test123456789',
      config: { model: 'gpt-4o' }
    },
    {
      name: 'Gemini Provider',
      provider: 'gemini',
      apiKey: 'AIzaSyDtest123456789012345',
      config: { model: 'gemini-1.5-pro' }
    }
  ];

  for (const testCase of testCases) {
    try {
      console.log(`Creating ${testCase.name}...`);
      const provider = AIProviderFactory.createProvider(
        testCase.provider,
        testCase.apiKey,
        testCase.config
      );
      
      console.log(`  ✅ Successfully created ${provider.getProviderName()} provider`);
      console.log(`  📚 Supported models: ${provider.getSupportedModels().join(', ')}`);
      console.log(`  🔑 API key valid: ${provider.validateApiKey()}`);
    } catch (error) {
      console.log(`  ❌ Failed to create ${testCase.name}: ${error.message}`);
    }
    console.log();
  }
}

async function testInvalidScenarios() {
  console.log('🚫 Testing Invalid Scenarios...\n');

  // Test invalid provider
  try {
    AIProviderFactory.createProvider('invalid-provider', 'test-key');
    console.log('  ❌ Should have failed for invalid provider');
  } catch (error) {
    console.log(`  ✅ Correctly rejected invalid provider: ${error.message}`);
  }

  // Test missing API key
  try {
    AIProviderFactory.createProvider('anthropic', null);
    console.log('  ❌ Should have failed for missing API key');
  } catch (error) {
    console.log(`  ✅ Correctly rejected missing API key: ${error.message}`);
  }

  // Test invalid API key format
  try {
    AIProviderFactory.createProvider('anthropic', 'invalid-key-format');
    console.log('  ❌ Should have failed for invalid API key format');
  } catch (error) {
    console.log(`  ✅ Correctly rejected invalid API key format: ${error.message}`);
  }
}

async function testProviderInterfaces() {
  console.log('\n🔌 Testing Provider Interfaces...\n');

  // Create test providers with mock keys (won't actually call APIs)
  const providers = [
    { name: 'Anthropic', instance: new AnthropicProvider('sk-ant-test123', { model: 'claude-sonnet-4-20250514' }) },
    { name: 'OpenAI', instance: new OpenAIProvider('sk-test123', { model: 'gpt-4o' }) },
    { name: 'Gemini', instance: new GeminiProvider('AIzaSyDtest123456789012345', { model: 'gemini-1.5-pro' }) }
  ];

  for (const { name, instance } of providers) {
    console.log(`Testing ${name} Provider Interface:`);
    
    try {
      // Test basic methods (these should not make API calls)
      console.log(`  Provider name: ${instance.getProviderName()}`);
      console.log(`  Supported models: ${instance.getSupportedModels().slice(0, 2).join(', ')}...`);
      console.log(`  API key validation: ${instance.validateApiKey()}`);
      console.log(`  Max tokens for 'medium': ${instance.getMaxTokensForLength('medium')}`);
      
      // Test helper methods
      const topRepos = instance.selectTopRepositories(mockGithubData.repositories, 2);
      console.log(`  Top repositories: ${topRepos.map(r => r.name).join(', ')}`);
      
      console.log(`  ✅ ${name} interface working correctly`);
    } catch (error) {
      console.log(`  ❌ ${name} interface error: ${error.message}`);
    }
    console.log();
  }
}

async function main() {
  console.log('🚀 AI Provider Integration Test Suite\n');
  console.log('=' .repeat(50));

  try {
    await testProviderFactory();
    await testProviderCreation();
    await testInvalidScenarios();
    await testProviderInterfaces();
    
    console.log('\n' + '=' .repeat(50));
    console.log('✅ All tests completed successfully!');
    console.log('\n💡 Note: These tests verify the provider setup and interfaces.');
    console.log('💡 To test actual AI generation, you need valid API keys.');
    
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  main();
}

module.exports = {
  testProviderFactory,
  testProviderCreation,
  testInvalidScenarios,
  testProviderInterfaces,
  mockGithubData
};