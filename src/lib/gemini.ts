import { GoogleGenerativeAI } from '@google/generative-ai'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY

if (!API_KEY) {
  console.warn('Gemini API key not found. AI features will be disabled.')
}

const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null

export const geminiModel = genAI?.getGenerativeModel({ 
  model: 'gemini-1.5-flash',
  generationConfig: {
    temperature: 0.7,
    topP: 0.8,
    topK: 40,
    maxOutputTokens: 2048,
  }
})

export type AIPromptType = 
  | 'improve'
  | 'summarize'
  | 'expand'
  | 'translate'
  | 'grammar'
  | 'tone'
  | 'outline'
  | 'questions'
  | 'custom'

export interface AIRequest {
  type: AIPromptType
  content: string
  customPrompt?: string
  language?: string
  tone?: string
}

export const generateAIResponse = async (request: AIRequest): Promise<string> => {
  if (!geminiModel) {
    throw new Error('Gemini AI is not configured. Please add your API key to environment variables.')
  }

  if (!request.content.trim()) {
    throw new Error('No content provided for AI processing.')
  }

  const prompts = {
    improve: `Please improve the following text by making it clearer, more engaging, and better structured while maintaining the original meaning and intent. Focus on enhancing readability, flow, and impact:\n\n${request.content}`,
    
    summarize: `Please provide a clear and concise summary of the following text, capturing the main points and key insights. Keep it informative yet brief:\n\n${request.content}`,
    
    expand: `Please expand on the following text by adding more details, examples, explanations, and context while maintaining the same style and tone. Make it more comprehensive and informative:\n\n${request.content}`,
    
    translate: `Please translate the following text to ${request.language || 'English'}, maintaining the original meaning, tone, and style as much as possible:\n\n${request.content}`,
    
    grammar: `Please correct any grammar, spelling, punctuation, and syntax errors in the following text while preserving the original meaning, style, and voice:\n\n${request.content}`,
    
    tone: `Please rewrite the following text in a ${request.tone || 'professional'} tone while maintaining the original meaning and key information:\n\n${request.content}`,
    
    outline: `Please create a detailed, well-structured outline based on the following content. Use clear headings, subheadings, and bullet points to organize the information logically:\n\n${request.content}`,
    
    questions: `Please generate thoughtful, comprehensive study questions based on the following content. Include different types of questions (factual, analytical, critical thinking) that would help with understanding and retention:\n\n${request.content}`,
    
    custom: request.customPrompt ? `${request.customPrompt}\n\nContent to process:\n${request.content}` : request.content
  }

  try {
    const result = await geminiModel.generateContent(prompts[request.type])
    const response = await result.response
    const text = response.text()
    
    if (!text || text.trim().length === 0) {
      throw new Error('AI returned an empty response. Please try again.')
    }
    
    return text.trim()
  } catch (error) {
    console.error('Gemini AI Error:', error)
    
    if (error instanceof Error) {
      if (error.message.includes('API_KEY')) {
        throw new Error('Invalid API key. Please check your Gemini API key configuration.')
      } else if (error.message.includes('quota')) {
        throw new Error('API quota exceeded. Please try again later.')
      } else if (error.message.includes('safety')) {
        throw new Error('Content was blocked by safety filters. Please try different text.')
      } else {
        throw new Error(`AI processing failed: ${error.message}`)
      }
    }
    
    throw new Error('Failed to generate AI response. Please try again.')
  }
}

export const generateNoteTitle = async (content: string): Promise<string> => {
  if (!geminiModel || !content.trim()) {
    return 'Untitled Note'
  }

  try {
    const prompt = `Based on the following content, generate a concise and descriptive title (maximum 8 words). The title should capture the main topic or theme:\n\n${content.substring(0, 500)}`
    const result = await geminiModel.generateContent(prompt)
    const response = await result.response
    const title = response.text().replace(/['"]/g, '').trim()
    
    // Ensure title is not too long
    if (title.length > 60) {
      return title.substring(0, 57) + '...'
    }
    
    return title || 'Untitled Note'
  } catch (error) {
    console.error('Error generating title:', error)
    return 'Untitled Note'
  }
}

export const generateNoteTags = async (content: string): Promise<string[]> => {
  if (!geminiModel || !content.trim()) {
    return []
  }

  try {
    const prompt = `Based on the following content, generate 3-5 relevant tags (single words or short phrases, separated by commas). Tags should be specific and useful for categorization:\n\n${content.substring(0, 500)}`
    const result = await geminiModel.generateContent(prompt)
    const response = await result.response
    const tagsText = response.text()
    
    return tagsText
      .split(',')
      .map(tag => tag.trim().replace(/['"]/g, ''))
      .filter(tag => tag.length > 0 && tag.length <= 20)
      .slice(0, 5)
  } catch (error) {
    console.error('Error generating tags:', error)
    return []
  }
}

export const isGeminiConfigured = (): boolean => {
  return !!API_KEY && !!geminiModel
}