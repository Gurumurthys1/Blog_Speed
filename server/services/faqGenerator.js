import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize OpenAI (will use mock if no API key)
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

/**
 * Generate 5 FAQ questions based on company information
 * @param {Object} companyData - Company onboarding data
 * @returns {Array} Array of FAQ objects with questions
 */
export async function generateFAQQuestions(companyData) {
  try {
    const prompt = `
Based on the following company information, generate 5 important FAQ questions that potential customers would ask about this business. Return only the questions as a JSON array.

Company Information:
- Company Name: ${companyData.companyName}
- Industry: ${companyData.industry}
- Website: ${companyData.websiteUrl}
- USP: ${companyData.usp}
- Services: ${companyData.services?.join(', ') || 'Not specified'}
- Target Audience: ${companyData.targetAudience || 'Not specified'}

Generate questions that are:
1. Relevant to the industry and services
2. Common customer concerns
3. About pricing, process, or benefits
4. Specific to their USP
5. About their target audience needs

Return format: ["Question 1?", "Question 2?", "Question 3?", "Question 4?", "Question 5?"]
`;

    if (openai) {
      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500,
        temperature: 0.7,
      });

      const content = response.choices[0].message.content.trim();
      const questions = JSON.parse(content);
      
      return questions.map(question => ({
        question: question,
        answer: '', // To be filled by user
      }));
    } else {
      // Mock FAQ questions when no OpenAI API key
      return generateMockFAQQuestions(companyData);
    }
  } catch (error) {
    console.error('FAQ generation error:', error);
    return generateMockFAQQuestions(companyData);
  }
}

/**
 * Generate mock FAQ questions when OpenAI is not available
 * @param {Object} companyData - Company onboarding data
 * @returns {Array} Array of mock FAQ objects
 */
function generateMockFAQQuestions(companyData) {
  const industry = companyData.industry?.toLowerCase() || 'business';
  const companyName = companyData.companyName || 'our company';
  
  const mockQuestions = [
    `What services does ${companyName} offer?`,
    `How much do your ${industry} services cost?`,
    `What makes ${companyName} different from competitors?`,
    `How long does it take to see results?`,
    `Do you offer support after the project is completed?`
  ];
  
  return mockQuestions.map(question => ({
    question: question,
    answer: '', // To be filled by user
  }));
}

/**
 * Validate FAQ responses
 * @param {Array} faqResponses - Array of FAQ objects with questions and answers
 * @returns {Object} Validation result
 */
export function validateFAQResponses(faqResponses) {
  const errors = [];
  
  if (!Array.isArray(faqResponses)) {
    return { valid: false, errors: ['FAQ responses must be an array'] };
  }
  
  if (faqResponses.length !== 5) {
    return { valid: false, errors: ['Exactly 5 FAQ responses are required'] };
  }
  
  faqResponses.forEach((faq, index) => {
    if (!faq.question || faq.question.trim().length === 0) {
      errors.push(`Question ${index + 1} is required`);
    }
    
    if (!faq.answer || faq.answer.trim().length < 10) {
      errors.push(`Answer ${index + 1} must be at least 10 characters long`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors: errors
  };
}
