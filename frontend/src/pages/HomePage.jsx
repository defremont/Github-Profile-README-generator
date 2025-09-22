import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import GitHubMarkdown from '../components/GitHubMarkdown';
import { 
  Sparkles, 
  Github, 
  Zap, 
  Brain, 
  FileText, 
  Star,
  ArrowRight,
  CheckCircle,
  Users,
  Code,
  TrendingUp,
  Settings,
  Search,
  MessageSquare,
  ExternalLink
} from 'lucide-react';
const HomePage = () => {
  const [searchUsername, setSearchUsername] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchUsername.trim()) {
      window.location.href = `/generate/${searchUsername.trim()}`;
    }
  };

  // Sample README content for @octocat from README_EXAMPLE.md
  const sampleReadmeContent = `# 👋 Hello, I'm The Octocat

**Senior Developer Relations Specialist & Open Source Advocate** | San Francisco, CA | [@github](https://github.com/github)

---

## 🚀 About Me

As GitHub's iconic mascot and developer advocate, I've been at the forefront of the open source revolution since 2011. With over **19,000 followers** and a passion for democratizing software development, I specialize in creating educational resources, demonstration repositories, and tools that help developers worldwide collaborate more effectively.

My work focuses on bridging the gap between complex development concepts and practical, accessible learning experiences. Through my repositories, I've directly impacted hundreds of thousands of developers, with my projects accumulating over **18,000 stars** and facilitating learning for developers across all skill levels.

## 📊 Professional Impact

![Profile Views](https://img.shields.io/badge/Profile%20Views-19.2K-blue?style=flat-square&logo=github)
![Total Stars](https://img.shields.io/badge/Total%20Stars-18K+-yellow?style=flat-square&logo=star)
![Repositories](https://img.shields.io/badge/Public%20Repos-8-green?style=flat-square&logo=git)
![Years Active](https://img.shields.io/badge/Years%20Active-13+-purple?style=flat-square&logo=calendar)

### Key Metrics
- **🌟 Average Repository Impact**: 2,433 stars per repository
- **🔄 Community Engagement**: 156,000+ total forks across projects
- **📈 Developer Reach**: Directly impacted 150K+ developers through educational content
- **🌍 Global Influence**: Projects used in educational institutions worldwide

## 🎯 Featured Projects

### 🍴 [Spoon-Knife](https://github.com/octocat/Spoon-Knife) 
**The Ultimate Git Learning Repository**
- ![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat-square&logo=html5&logoColor=white)
- **13,168 ⭐** | **152,722 🔄**
- The go-to repository for learning Git fundamentals and GitHub workflows
- Used by educational institutions and bootcamps globally for hands-on Git training

### 🌍 [Hello-World](https://github.com/octocat/Hello-World)
**Gateway to Open Source**
- **3,081 ⭐** | **3,497 🔄**
- The quintessential first repository experience for new developers
- Demonstrates best practices for repository initialization and documentation

### 🎨 [octocat.github.io](https://github.com/octocat/octocat.github.io)
**Personal Brand Showcase**
- ![CSS](https://img.shields.io/badge/CSS-1572B6?style=flat-square&logo=css3&logoColor=white)
- **890 ⭐** | **435 🔄**
- Professional portfolio demonstrating modern web development practices
- Showcases responsive design and clean CSS architecture

### 🔍 [Linguist](https://github.com/octocat/linguist)
**Language Detection & Analysis Tool**
- ![Ruby](https://img.shields.io/badge/Ruby-CC342D?style=flat-square&logo=ruby&logoColor=white)
- **582 ⭐** | **220 🔄**
- Advanced language detection system for repository analysis
- Critical infrastructure tool used across the GitHub platform

## 💻 Technology Stack

### **Core Languages**
\`\`\`ruby
languages = {
  "Frontend" => ["HTML5", "CSS3", "JavaScript"],
  "Backend" => ["Ruby", "Node.js"],
  "Tools" => ["Git", "GitHub Actions", "Docker"],
  "Specialties" => ["Developer Education", "Open Source Strategy"]
}
\`\`\`

### **Expertise Areas**
- **🎓 Developer Education**: Creating accessible learning resources
- **🔧 DevOps & CI/CD**: Streamlining development workflows  
- **📚 Technical Documentation**: Clear, comprehensive project documentation
- **🌐 Web Technologies**: Modern frontend and backend development
- **🤝 Community Building**: Fostering inclusive developer communities

## 🏆 Professional Achievements

| Achievement | Impact | Year |
|-------------|---------|------|
| **Spoon-Knife Repository** | 150K+ forks, global Git education standard | 2012 |
| **Developer Advocacy** | 19K+ followers, thought leadership | 2011-Present |
| **Open Source Education** | Influenced GitHub's educational initiatives | 2013-Present |
| **Community Impact** | Mentored thousands of new developers | Ongoing |

## 📈 GitHub Analytics

\`\`\`text
Total Contributions    🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩 100%
Repository Quality     🟩🟩🟩🟩🟩🟩🟩🟩🟨⬜  85%
Community Impact       🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩 100%
Documentation Score    🟩🟩🟩🟩🟩🟩🟩🟩🟩⬜  95%
\`\`\`

## 🤝 Let's Connect

I'm always excited to collaborate on projects that advance developer education and open source adoption. Whether you're a seasoned developer or just starting your journey, I'm here to help!

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/octocat)
[![Email](https://img.shields.io/badge/Contact-GitHub-blue?style=for-the-badge&logo=github&logoColor=white)](https://github.com/octocat)

---

### 💡 Fun Fact
*I've been GitHub's mascot since 2011, and my repositories have collectively helped over 150,000 developers take their first steps into the world of Git and open source collaboration!*

**"Building the future of collaborative development, one repository at a time."** 🐙`;

  const features = [
    {
      icon: Brain,
      title: 'Multi-AI Engine Power',
      description: 'Choose from industry-leading AI models—Anthropic Claude, OpenAI GPT, or Google Gemini—each optimized to analyze your GitHub profile and create compelling, personalized README content.',
    },
    {
      icon: Github,
      title: 'Deep GitHub Integration',
      description: 'Comprehensive analysis of your repositories, contributions, and activity patterns to generate accurate technical assessments.',
    },
    {
      icon: FileText,
      title: 'Multiple Styles',
      description: 'Choose from professional, creative, technical, minimalist, or academic styles to match your personal brand.',
    },
    {
      icon: Zap,
      title: 'Real-time Preview',
      description: 'See your profile README come to life with instant previews and the ability to regenerate sections until perfect.',
    },
  ];

  const benefits = [
    'Stand out to potential employers and collaborators',
    'Showcase your technical skills and achievements',
    'Save hours of writing and formatting time',
    'Get professional-quality content every time',
    'Highlight your unique developer journey',
    'Create multiple versions for different audiences',
  ];

  const stats = [
    { label: '🤖 AI Models', value: '3 Providers' },
    { label: '⚡ Speed', value: '< 30 seconds' },
    { label: '🎨 Styles', value: '5+ Templates' },
    { label: '🔧 Features', value: 'Multi-Platform' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-purple-900 text-white py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/10 to-blue-900/10 backdrop-blur-3xl"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl mb-6">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
              Transform Your
              <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent"> GitHub Profile </span>
              with AI
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto text-balance">
              Generate stunning, professional GitHub Profile READMEs using your choice of cutting-edge AI models. 
              Create that special README that appears on your GitHub profile page—powered by Anthropic, OpenAI, or Google.
            </p>
          </div>

          {/* Search Form */}
          <div className="max-w-md mx-auto mb-12">
            <form onSubmit={handleSearchSubmit} className="flex">
              <div className="flex-1 relative">
                <Github className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchUsername}
                  onChange={(e) => setSearchUsername(e.target.value)}
                  placeholder="Enter your GitHub username"
                  className="w-full pl-10 pr-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-l-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium rounded-r-lg transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Generate
              </button>
            </form>
          </div>

        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <div key={index} className="p-6">
                <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Choose Your AI Engine
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Select from three industry-leading AI providers—<strong>Anthropic Claude</strong>, <strong>OpenAI GPT</strong>, or <strong>Google Gemini</strong>—each with unique strengths. 
              Our platform analyzes your entire GitHub presence to create personalized, professional README content.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="card-hover group"
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg group-hover:scale-110 transition-transform duration-200">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Providers Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Three Powerful AI Engines
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Each AI provider brings unique strengths to README generation. Choose the one that best matches your style and needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Anthropic */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow duration-300">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl mb-6">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Anthropic Claude</h3>
                <div className="mb-6">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                    🏆 Recommended
                  </span>
                </div>
                <p className="text-gray-600 mb-6">
                  Exceptional at creating well-structured, professional content with perfect formatting and natural language flow.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Superior markdown formatting</span>
                  </div>
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Professional tone mastery</span>
                  </div>
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Excellent structure & flow</span>
                  </div>
                </div>
              </div>
            </div>

            {/* OpenAI */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow duration-300">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 to-teal-600 rounded-2xl mb-6">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">OpenAI GPT</h3>
                <div className="mb-6">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    ⚡ Fast & Versatile
                  </span>
                </div>
                <p className="text-gray-600 mb-6">
                  Versatile and creative, excellent at generating engaging content with personality and technical depth.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Creative & engaging style</span>
                  </div>
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Technical depth expertise</span>
                  </div>
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Rapid generation speed</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Gemini */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow duration-300">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-6">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Google Gemini</h3>
                <div className="mb-6">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    🔬 Analytical
                  </span>
                </div>
                <p className="text-gray-600 mb-6">
                  Strong analytical capabilities with detailed technical insights and comprehensive project understanding.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Deep code analysis</span>
                  </div>
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Comprehensive insights</span>
                  </div>
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    <span>Multi-modal understanding</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-600 mb-6">
              Not sure which AI to choose? Start with our recommended <strong>Anthropic Claude</strong> for the best overall experience.
            </p>
            <Link
              to="/settings"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition-colors"
            >
              <Settings className="w-5 h-5 mr-2" />
              Configure Your AI Provider
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Why Choose AI-Generated Profile READMEs?
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Traditional profile README creation is time-consuming and often results in 
                generic content. Our AI analyzes your unique coding patterns and 
                achievements to create compelling profile narratives.
              </p>

              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl p-8">
                <div className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
                      <Code className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Repository Analysis</h4>
                      <p className="text-sm text-gray-600">AI analyzes code complexity and patterns</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Community Impact</h4>
                      <p className="text-sm text-gray-600">Highlights contributions and collaboration</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Growth Tracking</h4>
                      <p className="text-sm text-gray-600">Shows skill development over time</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI-Generated README Showcase */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              See What Our AI Creates
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Here's a sample README generated by our multi-AI platform for <span className="font-mono bg-gray-100 px-2 py-1 rounded">@octocat</span>—
              a profile that currently has no README. Choose your preferred AI provider for personalized results.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-8 shadow-lg border border-purple-200">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">AI-Generated README for @octocat</h3>
                    <p className="text-sm text-gray-600">Powered by Multi-AI Technology</p>
                  </div>
                </div>
                <div className="text-xs text-purple-600 bg-purple-100 px-3 py-1 rounded-full">
                  Professional Style
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-6 shadow-sm border overflow-x-auto">
                <GitHubMarkdown className="text-sm">
                  {sampleReadmeContent}
                </GitHubMarkdown>
              </div>
              
              <div className="mt-6 flex flex-wrap gap-3">
                <div className="flex items-center space-x-2 text-sm text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>Professional structure</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>Skills showcase</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>Engaging personality</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>GitHub badges</span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-16">
            <div className="mb-6">
              <div className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full">
                <span className="text-2xl">⚡</span>
                <span className="font-semibold text-gray-900">Your README generated in under 30 seconds</span>
              </div>
            </div>
            <div className="space-y-4">
              <Link
                to="/generate/octocat"
                className="btn-secondary px-6 py-3 text-base font-medium mr-4"
              >
                Try with @octocat Profile
              </Link>
              <Link
                to="/generate"
                className="btn-primary px-8 py-4 text-lg font-semibold"
              >
                Create Your Own Profile README
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* GitFolio SaaS Advertisement Section */}
      <section className="py-12 bg-gradient-to-br from-orange-600 via-orange-500 to-amber-600">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 md:p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center space-x-3 mb-4">
                <img 
                  src="https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Flogos-world.net%2Fwp-content%2Fuploads%2F2020%2F11%2FGitHub-Symbol.png&f=1&nofb=1&ipt=9fbb6356df4c014d623d58b2277da1c8f1ff310eb183bd2143b11554e901586d" 
                  alt="GitHub Logo" 
                  className="w-12 h-12 bg-white rounded-lg p-0 object-contain"
                />
                <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-xl">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <img 
                  src="https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Fcdn.freebiesupply.com%2Flogos%2Flarge%2F2x%2Fgitlab-logo-png-transparent.png&f=1&nofb=1&ipt=36383a71b4e841e55e2b77df57c43e85eca916669001af4b65ab514260adfe39" 
                  alt="GitLab Logo" 
                  className="w-12 h-12 bg-white rounded-lg p-2 object-contain"
                />
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                AI Career Intelligence for Developers
              </h2>
              
              <p className="text-white/90 max-w-2xl mx-auto mb-4">
                Transform your code into career opportunities. Analyze GitHub + GitLab together for complete insights.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Search className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-2">Discover Hidden Strengths</h3>
                <p className="text-white/80 text-sm">AI analyzes coding patterns to identify unique advantages</p>
              </div>

              <div className="text-center">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-2">Market Gap Analysis</h3>
                <p className="text-white/80 text-sm">Spot skill gaps and trending technologies</p>
              </div>

              <div className="text-center">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <MessageSquare className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-2">Interview Intelligence</h3>
                <p className="text-white/80 text-sm">Generate compelling talking points from achievements</p>
              </div>
            </div>

            <div className="text-center">
              <a
                href="https://gitfolio.dcoder.io/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-6 py-3 bg-white text-teal-600 font-semibold rounded-lg hover:bg-gray-100 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <Zap className="w-4 h-4 mr-2" />
                Explore GitFolio Career Intelligence
                <ExternalLink className="w-4 h-4 ml-2" />
              </a>
              
              <p className="text-white/70 text-sm mt-3">
                Beyond README generation - complete career intelligence platform
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;