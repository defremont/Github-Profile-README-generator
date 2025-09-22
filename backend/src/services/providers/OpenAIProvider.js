const { OpenAI } = require('openai');
const BaseAIProvider = require('./BaseAIProvider');
const logger = require('../../utils/logger');

class OpenAIProvider extends BaseAIProvider {
  constructor(apiKey, config = {}) {
    super(apiKey, config);
    this.model = config.model || 'gpt-4o';
    this.client = new OpenAI({ apiKey: this.apiKey });
    logger.info('OpenAI provider initialized', { model: this.model });
  }

  getProviderName() {
    return 'openai';
  }

  getSupportedModels() {
    return [
      'gpt-4o',
      'gpt-4o-mini',
      'gpt-4-turbo',
      'gpt-4',
      'gpt-3.5-turbo'
    ];
  }

  validateApiKey() {
    return super.validateApiKey() && this.apiKey.startsWith('sk-');
  }

  async generateReadmeProfile(githubData, options = {}) {
    try {
      const {
        style = 'professional',
        includeStats = true,
        includeProjects = true,
        includeTechnologies = true,
        maxLength = 'medium',
        existingReadme = null,
        generationMode = 'new'
      } = options;

      const prompt = this.buildReadmePrompt(githubData, {
        style,
        includeStats,
        includeProjects,
        includeTechnologies,
        maxLength,
        existingReadme,
        generationMode
      });

      logger.info('Generating README with OpenAI', { 
        style, 
        maxLength, 
        model: this.model,
        generationMode,
        hasExistingReadme: !!existingReadme
      });

      const response = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: this.getMaxTokensForLength(maxLength),
        messages: [
          {
            role: 'system',
            content: 'You are a professional technical writer specializing in GitHub README creation. Always output properly formatted Markdown with consistent structure, clear headers, and professional presentation. Use proper Markdown syntax including headers (##), bullet points (-), code blocks (```), links, and badges where appropriate. Ensure clean formatting and visual appeal.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3
      });

      const generatedContent = response.choices[0].message.content;
      
      return {
        content: generatedContent,
        metadata: {
          provider: 'openai',
          model: this.model,
          style,
          tokensUsed: response.usage.completion_tokens,
          totalTokens: response.usage.total_tokens,
          generatedAt: new Date().toISOString(),
          generationMode,
          improvedExisting: generationMode === 'improve' && !!existingReadme
        }
      };
    } catch (error) {
      logger.error('Error generating README profile with OpenAI:', error.message);
      throw new Error(`OpenAI generation failed: ${error.message}`);
    }
  }

  async generateProjectDescriptions(repositories, maxProjects = 6) {
    try {
      const topRepos = this.selectTopRepositories(repositories, maxProjects);
      const prompt = this.buildProjectDescriptionsPrompt(topRepos);

      const response = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3
      });

      const descriptions = this.parseProjectDescriptions(response.choices[0].message.content, topRepos);
      
      return {
        descriptions,
        metadata: {
          provider: 'openai',
          model: this.model,
          tokensUsed: response.usage.completion_tokens,
          totalTokens: response.usage.total_tokens,
          repositoriesAnalyzed: topRepos.length
        }
      };
    } catch (error) {
      logger.error('Error generating project descriptions with OpenAI:', error.message);
      throw new Error(`OpenAI project description generation failed: ${error.message}`);
    }
  }

  async generateProfessionalSummary(githubData, targetAudience = 'general') {
    try {
      const prompt = this.buildProfessionalSummaryPrompt(githubData, targetAudience);

      const response = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: 800,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3
      });

      return {
        summary: response.choices[0].message.content.trim(),
        metadata: {
          provider: 'openai',
          model: this.model,
          targetAudience,
          tokensUsed: response.usage.completion_tokens,
          totalTokens: response.usage.total_tokens
        }
      };
    } catch (error) {
      logger.error('Error generating professional summary with OpenAI:', error.message);
      throw new Error(`OpenAI professional summary generation failed: ${error.message}`);
    }
  }

  async generateSkillsAssessment(githubData) {
    try {
      const prompt = this.buildSkillsAssessmentPrompt(githubData);

      const response = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3
      });

      const skillsData = this.parseSkillsAssessment(response.choices[0].message.content);
      
      return {
        ...skillsData,
        metadata: {
          provider: 'openai',
          model: this.model,
          tokensUsed: response.usage.completion_tokens,
          totalTokens: response.usage.total_tokens
        }
      };
    } catch (error) {
      logger.error('Error generating skills assessment with OpenAI:', error.message);
      throw new Error(`OpenAI skills assessment generation failed: ${error.message}`);
    }
  }

  async generateAchievementHighlights(githubData, maxAchievements = 5) {
    try {
      const prompt = this.buildAchievementHighlightsPrompt(githubData, maxAchievements);

      const response = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: 1200,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3
      });

      const achievements = this.parseAchievements(response.choices[0].message.content);
      
      return {
        achievements,
        metadata: {
          provider: 'openai',
          model: this.model,
          tokensUsed: response.usage.completion_tokens,
          totalTokens: response.usage.total_tokens
        }
      };
    } catch (error) {
      logger.error('Error generating achievement highlights with OpenAI:', error.message);
      throw new Error(`OpenAI achievement generation failed: ${error.message}`);
    }
  }

  // Use the same prompt building methods as Anthropic since they work well
  buildReadmePrompt(githubData, options) {
    const { profile, repositories, stats, organizations, recentActivity } = githubData;
    const { style, includeStats, includeProjects, includeTechnologies, maxLength, existingReadme, generationMode } = options;

    const styleInstructions = this.getStyleInstructions(style);
    const lengthInstructions = this.getLengthInstructions(maxLength);

    let taskDescription;
    
    if (existingReadme) {
      if (generationMode === 'improve') {
        taskDescription = `You are an expert technical writer and developer relations specialist. Analyze and improve the existing GitHub profile README.md for the following developer profile.

## EXISTING README CONTENT:
\`\`\`markdown
${existingReadme}
\`\`\`

## IMPROVEMENT TASK:
Enhance the existing README by:
- Analyzing the current content and identifying areas for improvement
- Incorporating the latest GitHub profile data below to update outdated information
- Improving the structure, readability, and professional appeal
- Adding missing sections or enhancing existing ones
- Maintaining the original voice and style while making it more compelling
- Ensuring all technical information is current and accurate

Please provide an improved version that builds upon the existing content rather than completely replacing it.`;
      } else {
        taskDescription = `You are an expert technical writer and developer relations specialist. Create a compelling, professional GitHub profile README.md for the following developer profile.

## EXISTING README REFERENCE:
The user currently has this README.md content:
\`\`\`markdown
${existingReadme}
\`\`\`

## GENERATION TASK:
Create a new README that:
- Uses the existing content as inspiration and context for understanding the user's preferences
- Incorporates all the latest GitHub profile data provided below
- Can reference good elements from the existing README but creates fresh, updated content
- Maintains professional quality while reflecting the user's development journey
- Uses current data to ensure accuracy and relevance

Generate a complete new README while being informed by their existing content preferences.`;
      }
    } else {
      taskDescription = `You are an expert technical writer and developer relations specialist. Create a compelling, professional GitHub profile README.md for the following developer profile.`;
    }

    return `${taskDescription}

## Developer Profile Analysis:
- **Username**: ${profile.login}
- **Name**: ${profile.name || 'Not provided'}
- **Bio**: ${profile.bio || 'Not provided'}
- **Location**: ${profile.location || 'Not specified'}
- **Company**: ${profile.company || 'Not specified'}
- **Public Repositories**: ${profile.public_repos}
- **Followers**: ${profile.followers}
- **Following**: ${profile.following}
- **Account Created**: ${profile.created_at}

## Repository Analysis:
${this.formatRepositoriesForPrompt(repositories, stats)}

## Technology Stack:
Primary Languages: ${stats.topLanguages.join(', ')}
Language Distribution: ${JSON.stringify(stats.languages)}

## Activity Patterns:
Development Style: ${stats.activityPatterns.developmentStyle}
Most Active Hour: ${stats.activityPatterns.mostActiveHour}:00
Recent Activity: ${recentActivity.length} events
Activity Types: ${JSON.stringify(stats.activityPatterns.eventTypes)}

## Organizations:
${organizations.map(org => `- ${org.login}`).join('\n') || 'None listed'}

## Content Requirements:
${styleInstructions}

${lengthInstructions}

### Sections to Include:
${includeStats ? '- Professional statistics and metrics showcase' : ''}
${includeProjects ? '- Featured projects with compelling descriptions' : ''}
${includeTechnologies ? '- Technology stack and skills presentation' : ''}
- Engaging introduction that tells the developer story
- Contact information and social links
- Professional achievements and contributions

### Technical Requirements:
- Use proper Markdown formatting with consistent structure and clean presentation
- Include relevant badges and shields where appropriate (use shields.io format: ![Badge](https://img.shields.io/...))
- Ensure the content is scan-friendly with clear headers (##, ###) and bullet points (-)
- Make it visually appealing and professional with proper spacing and formatting
- Focus on impact and achievements rather than just listing technologies
- Use code blocks (\`\`\`) for code examples and technical snippets
- Include proper links [text](url) for external references
- Utilize emojis sparingly for visual appeal in section headers (📚, 🚀, 💼, etc.)
- Ensure consistent formatting throughout the document
- Use tables where appropriate for structured data presentation

### Writing Style:
- Write in an engaging, professional tone
- Avoid generic templates - make it unique to this developer
- Use active voice and strong action verbs
- Balance technical details with human elements
- Create a narrative that connects the dots between projects and skills

Generate a complete GitHub profile README that will make this developer stand out to potential employers, collaborators, and the broader developer community.`;
  }

  buildProjectDescriptionsPrompt(repositories) {
    return `As a technical writing expert, create compelling project descriptions for these GitHub repositories. Each description should highlight the technical achievements, impact, and unique aspects of the project.

## Repositories to Analyze:

${repositories.map(repo => `
### ${repo.name}
- **Description**: ${repo.description || 'No description provided'}
- **Language**: ${repo.language || 'Not specified'}
- **Stars**: ${repo.stargazers_count}
- **Forks**: ${repo.forks_count}
- **Size**: ${repo.size} KB
- **Last Updated**: ${repo.updated_at}
- **Topics**: ${repo.topics?.join(', ') || 'None'}
- **Languages Used**: ${JSON.stringify(repo.languages || {})}
- **Complexity Score**: ${repo.complexity?.score || 'Not calculated'}
- **Has Wiki**: ${repo.has_wiki}
- **Has Pages**: ${repo.has_pages}
`).join('\n')}

## Instructions:
1. Create 2-3 sentence descriptions that are engaging and professional
2. Highlight technical challenges solved and technologies used
3. Mention impact metrics (stars, forks) if significant
4. Focus on what makes each project unique or innovative
5. Use technical language appropriately for a developer audience
6. Avoid generic descriptions - make each one specific to the project

Format each description as:
**Project Name**: Description here.

Generate compelling descriptions that will make potential employers and collaborators want to explore these projects further.`;
  }

  buildProfessionalSummaryPrompt(githubData, targetAudience) {
    const { profile, stats } = githubData;
    
    const audienceInstructions = {
      'general': 'Write for a general professional audience including recruiters and potential collaborators',
      'technical': 'Write for a technical audience of developers and engineering managers',
      'recruiter': 'Write for recruiters and hiring managers who may not be deeply technical',
      'academic': 'Write for an academic or research-oriented audience'
    };

    return `Create a compelling professional summary (2-3 sentences) for this developer's GitHub profile.

## Developer Profile:
- **Experience Level**: Based on ${profile.public_repos} repositories and ${stats.totalStars} total stars
- **Primary Technologies**: ${stats.topLanguages.join(', ')}
- **Development Style**: ${stats.activityPatterns.developmentStyle}
- **Repository Categories**: ${Object.entries(stats.repositoryCategories).map(([k,v]) => `${k}: ${v}`).join(', ')}
- **Most Starred Project**: ${stats.mostStarredRepo.name} (${stats.mostStarredRepo.stargazers_count} stars)
- **Activity Score**: ${stats.recentActivityScore}/100

## Target Audience:
${audienceInstructions[targetAudience]}

## Requirements:
- 2-3 sentences maximum
- Highlight key strengths and expertise areas
- Include 1-2 specific achievements or metrics if impressive
- Use active, confident language
- Make it memorable and distinctive
- Focus on value proposition for potential collaborators/employers

Generate a professional summary that positions this developer as a skilled and accomplished professional in their field.`;
  }

  buildSkillsAssessmentPrompt(githubData) {
    const { stats, repositories } = githubData;

    return `Analyze this developer's GitHub profile and create a comprehensive skills assessment.

## Profile Data:
- **Languages**: ${JSON.stringify(stats.languages)}
- **Repository Categories**: ${JSON.stringify(stats.repositoryCategories)}
- **Total Repositories**: ${stats.totalRepositories}
- **Development Style**: ${stats.activityPatterns.developmentStyle}
- **Complex Projects**: ${repositories.filter(r => r.complexity?.level === 'advanced').length}

## Sample Projects Analysis:
${repositories.slice(0, 10).map(repo => `
- **${repo.name}**: ${repo.language} | Complexity: ${repo.complexity?.level || 'basic'} | Stars: ${repo.stargazers_count}
`).join('')}

## Instructions:
Categorize skills into these areas and provide assessment:

1. **Programming Languages** (rate proficiency: Beginner/Intermediate/Advanced/Expert)
2. **Frameworks & Libraries** (infer from project patterns)
3. **Development Practices** (based on repo organization, documentation, etc.)
4. **Domain Expertise** (web, mobile, data science, etc.)
5. **Soft Skills** (collaboration, open source contribution, community engagement)

Format as JSON:
{
  "programmingLanguages": {
    "language": "proficiency_level"
  },
  "frameworks": ["framework1", "framework2"],
  "developmentPractices": ["practice1", "practice2"],
  "domainExpertise": ["domain1", "domain2"],
  "softSkills": ["skill1", "skill2"],
  "overallLevel": "Junior/Mid/Senior/Staff"
}

Base assessments on actual evidence from the GitHub profile, not assumptions.`;
  }

  buildAchievementHighlightsPrompt(githubData, maxAchievements) {
    const { profile, stats, repositories } = githubData;

    return `Identify and articulate the top ${maxAchievements} achievements for this developer based on their GitHub profile.

## Profile Data:
- **Total Stars**: ${stats.totalStars}
- **Total Forks**: ${stats.totalForks}
- **Repository Count**: ${stats.totalRepositories}
- **Top Project**: ${stats.mostStarredRepo.name} (${stats.mostStarredRepo.stargazers_count} stars)
- **Languages Mastered**: ${Object.keys(stats.languages).length}
- **Activity Score**: ${stats.recentActivityScore}/100

## Notable Projects:
${repositories
  .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
  .slice(0, 10)
  .map(repo => `- ${repo.name}: ${repo.stargazers_count} stars, ${repo.forks_count} forks`)
  .join('\n')}

## Instructions:
Identify achievements that would impress:
- Potential employers
- Open source contributors
- Technical peers
- Industry professionals

Focus on:
- Quantifiable impact (stars, forks, contributions)
- Technical complexity and innovation
- Community engagement and leadership
- Consistency and growth over time
- Unique or standout projects

Format each achievement as:
"🏆 **Achievement Title**: Brief description highlighting impact and metrics"

Select the most impressive and diverse achievements that paint a complete picture of this developer's capabilities and impact.`;
  }

  parseProjectDescriptions(response, repositories) {
    const lines = response.split('\n');
    const descriptions = {};
    
    repositories.forEach(repo => {
      const repoLine = lines.find(line => 
        line.includes(`**${repo.name}**`) || line.includes(repo.name)
      );
      
      if (repoLine) {
        const description = repoLine.replace(/^\*\*[^*]+\*\*:?\s*/, '').trim();
        descriptions[repo.name] = description;
      }
    });

    return descriptions;
  }

  parseSkillsAssessment(response) {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      logger.warn('Could not parse skills assessment JSON, using fallback');
    }

    return {
      programmingLanguages: {},
      frameworks: [],
      developmentPractices: [],
      domainExpertise: [],
      softSkills: [],
      overallLevel: 'Mid'
    };
  }

  parseAchievements(response) {
    const achievementLines = response
      .split('\n')
      .filter(line => line.trim().startsWith('🏆') || line.includes('**'))
      .map(line => line.trim());

    return achievementLines.slice(0, 5);
  }
}

module.exports = OpenAIProvider;