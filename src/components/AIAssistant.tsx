import React, { useState } from 'react'
import { Sparkles, Wand2, FileText, Languages, CheckCircle, MessageSquare, List, HelpCircle, X, Loader2, Copy, Check, Brain, Zap, RefreshCw, Volume2 } from 'lucide-react'
import { generateAIResponse, AIPromptType, isGeminiConfigured } from '../lib/gemini'

interface AIAssistantProps {
  isOpen: boolean
  onClose: () => void
  selectedText?: string
  onApplyResult: (result: string) => void
}

const AI_ACTIONS = [
  {
    type: 'improve' as AIPromptType,
    label: 'Improve Writing',
    description: 'Make text clearer and more engaging',
    icon: Wand2,
    color: 'from-blue-500 to-purple-600',
    gradient: 'bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20',
    activeGradient: 'bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-800/40 dark:to-purple-800/40'
  },
  {
    type: 'summarize' as AIPromptType,
    label: 'Summarize',
    description: 'Create a concise summary',
    icon: FileText,
    color: 'from-green-500 to-emerald-600',
    gradient: 'bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20',
    activeGradient: 'bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-800/40 dark:to-emerald-800/40'
  },
  {
    type: 'expand' as AIPromptType,
    label: 'Expand',
    description: 'Add more details and examples',
    icon: MessageSquare,
    color: 'from-orange-500 to-red-600',
    gradient: 'bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20',
    activeGradient: 'bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-800/40 dark:to-red-800/40'
  },
  {
    type: 'grammar' as AIPromptType,
    label: 'Fix Grammar',
    description: 'Correct grammar and spelling',
    icon: CheckCircle,
    color: 'from-teal-500 to-cyan-600',
    gradient: 'bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20',
    activeGradient: 'bg-gradient-to-br from-teal-100 to-cyan-100 dark:from-teal-800/40 dark:to-cyan-800/40'
  },
  {
    type: 'outline' as AIPromptType,
    label: 'Create Outline',
    description: 'Generate a structured outline',
    icon: List,
    color: 'from-purple-500 to-pink-600',
    gradient: 'bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20',
    activeGradient: 'bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-800/40 dark:to-pink-800/40'
  },
  {
    type: 'questions' as AIPromptType,
    label: 'Study Questions',
    description: 'Generate study questions',
    icon: HelpCircle,
    color: 'from-indigo-500 to-blue-600',
    gradient: 'bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20',
    activeGradient: 'bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-800/40 dark:to-blue-800/40'
  }
]

const TONE_OPTIONS = [
  { value: 'professional', label: 'Professional', emoji: '💼' },
  { value: 'casual', label: 'Casual', emoji: '😊' },
  { value: 'academic', label: 'Academic', emoji: '🎓' },
  { value: 'friendly', label: 'Friendly', emoji: '🤝' },
  { value: 'formal', label: 'Formal', emoji: '🎩' },
  { value: 'creative', label: 'Creative', emoji: '🎨' }
]

const LANGUAGE_OPTIONS = [
  { value: 'English', label: 'English', flag: '🇺🇸' },
  { value: 'Spanish', label: 'Spanish', flag: '🇪🇸' },
  { value: 'French', label: 'French', flag: '🇫🇷' },
  { value: 'German', label: 'German', flag: '🇩🇪' },
  { value: 'Italian', label: 'Italian', flag: '🇮🇹' },
  { value: 'Portuguese', label: 'Portuguese', flag: '🇵🇹' },
  { value: 'Chinese', label: 'Chinese', flag: '🇨🇳' },
  { value: 'Japanese', label: 'Japanese', flag: '🇯🇵' },
  { value: 'Korean', label: 'Korean', flag: '🇰🇷' }
]

export const AIAssistant: React.FC<AIAssistantProps> = ({
  isOpen,
  onClose,
  selectedText = '',
  onApplyResult
}) => {
  const [activeAction, setActiveAction] = useState<AIPromptType | null>(null)
  const [selectedAction, setSelectedAction] = useState<AIPromptType | null>(null)
  const [customPrompt, setCustomPrompt] = useState('')
  const [selectedTone, setSelectedTone] = useState('professional')
  const [selectedLanguage, setSelectedLanguage] = useState('English')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)

  if (!isOpen) return null

  const handleAction = async (type: AIPromptType) => {
    if (!isGeminiConfigured()) {
      setError('Gemini AI is not configured. Please add your API key to environment variables.')
      return
    }

    if (!selectedText.trim() && type !== 'custom') {
      setError('Please select some text first or use the custom prompt option.')
      return
    }

    setSelectedAction(type)
    setActiveAction(type)
    setLoading(true)
    setError('')
    setResult('')

    try {
      const response = await generateAIResponse({
        type,
        content: selectedText || customPrompt,
        customPrompt: type === 'custom' ? customPrompt : undefined,
        language: type === 'translate' ? selectedLanguage : undefined,
        tone: type === 'tone' ? selectedTone : undefined
      })
      setResult(response)
    } catch (err) {
      console.error('AI Error:', err)
      setError(err instanceof Error ? err.message : 'An error occurred while processing your request')
    } finally {
      setLoading(false)
      setActiveAction(null)
    }
  }

  const handleCustomAction = () => {
    if (!customPrompt.trim()) {
      setError('Please enter a custom prompt.')
      return
    }
    handleAction('custom')
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
      setError('Failed to copy to clipboard')
    }
  }

  const handleApply = () => {
    onApplyResult(result)
    onClose()
  }

  const clearResult = () => {
    setResult('')
    setError('')
    setActiveAction(null)
    setSelectedAction(null)
  }

  const isConfigured = isGeminiConfigured()

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden border border-gray-200/50 dark:border-gray-700/50">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-r from-purple-50/80 to-pink-50/80 dark:from-purple-900/30 dark:to-pink-900/30">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="p-3 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl shadow-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <Sparkles className="w-2.5 h-2.5 text-white" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                AI Assistant
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <Zap className="w-3 h-3" />
                Powered by Gemini AI
                {isConfigured && (
                  <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-medium">
                    Ready
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
            >
              {showAdvanced ? 'Simple' : 'Advanced'}
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Configuration Warning */}
          {!isConfigured && (
            <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-yellow-500 rounded-lg">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">AI Setup Required</h3>
              </div>
              <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-3">
                To unlock AI features, add your Gemini API key to the environment variables.
              </p>
              <div className="bg-yellow-100 dark:bg-yellow-900/30 p-2 rounded-lg">
                <code className="text-xs text-yellow-800 dark:text-yellow-200">
                  VITE_GEMINI_API_KEY=your_api_key_here
                </code>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-sm font-medium text-red-800 dark:text-red-200">Error</span>
              </div>
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
              <button
                onClick={() => setError('')}
                className="mt-2 text-xs text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-200 underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Selected Text Display */}
          {selectedText && (
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200/50 dark:border-blue-800/50">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-200">Selected Text</h3>
                <span className="text-xs text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 rounded-full">
                  {selectedText.length} chars
                </span>
              </div>
              <div className="bg-white/50 dark:bg-gray-800/50 p-3 rounded-lg border border-blue-200/30 dark:border-blue-800/30">
                <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3 leading-relaxed">
                  {selectedText}
                </p>
              </div>
            </div>
          )}

          {/* Quick Actions Grid */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-purple-600" />
              Quick Actions
              {selectedAction && (
                <span className="text-sm text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30 px-2 py-1 rounded-full">
                  {AI_ACTIONS.find(a => a.type === selectedAction)?.label} selected
                </span>
              )}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {AI_ACTIONS.map((action) => {
                const Icon = action.icon
                const isActive = activeAction === action.type
                const isSelected = selectedAction === action.type
                const isDisabled = loading || !isConfigured
                
                return (
                  <button
                    key={action.type}
                    onClick={() => handleAction(action.type)}
                    disabled={isDisabled}
                    className={`group relative p-4 rounded-xl border transition-all duration-300 text-left overflow-hidden ${
                      isActive 
                        ? 'ring-2 ring-purple-500/30 shadow-lg scale-105 border-purple-300 dark:border-purple-600' 
                        : isSelected
                        ? 'ring-2 ring-blue-500/30 shadow-md border-blue-300 dark:border-blue-600'
                        : isDisabled
                        ? 'opacity-50 cursor-not-allowed border-gray-200 dark:border-gray-700'
                        : 'border-gray-200 dark:border-gray-700 hover:shadow-lg hover:scale-105 hover:border-purple-300 dark:hover:border-purple-600'
                    } ${isSelected ? action.activeGradient : action.gradient}`}
                  >
                    {/* Loading Overlay */}
                    {isActive && loading && (
                      <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 flex items-center justify-center rounded-xl">
                        <div className="flex items-center gap-2 text-purple-600">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm font-medium">Processing...</span>
                        </div>
                      </div>
                    )}

                    {/* Selection Indicator */}
                    {isSelected && !isActive && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                    
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`p-2.5 rounded-xl bg-gradient-to-r ${action.color} text-white shadow-lg group-hover:scale-110 transition-transform duration-200 ${isSelected ? 'scale-110' : ''}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <h4 className={`font-semibold transition-colors ${
                          isSelected 
                            ? 'text-blue-600 dark:text-blue-400' 
                            : 'text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400'
                        }`}>
                          {action.label}
                        </h4>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {action.description}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Advanced Options */}
          {showAdvanced && (
            <div className="mb-6 p-4 bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-800/50 dark:to-slate-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-indigo-600" />
                Advanced Options
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Translate */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-pink-500 to-rose-600 text-white">
                      <Languages className="w-4 h-4" />
                    </div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Translate Text</h4>
                    {selectedAction === 'translate' && (
                      <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full">
                        Selected
                      </span>
                    )}
                  </div>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                  >
                    {LANGUAGE_OPTIONS.map(lang => (
                      <option key={lang.value} value={lang.value}>
                        {lang.flag} {lang.label}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleAction('translate')}
                    disabled={loading || !isConfigured}
                    className={`w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed ${
                      selectedAction === 'translate'
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
                        : 'bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white'
                    }`}
                  >
                    {loading && activeAction === 'translate' ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Translating...
                      </div>
                    ) : (
                      'Translate'
                    )}
                  </button>
                </div>

                {/* Change Tone */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-violet-500 to-purple-600 text-white">
                      <Volume2 className="w-4 h-4" />
                    </div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Change Tone</h4>
                    {selectedAction === 'tone' && (
                      <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full">
                        Selected
                      </span>
                    )}
                  </div>
                  <select
                    value={selectedTone}
                    onChange={(e) => setSelectedTone(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                  >
                    {TONE_OPTIONS.map(tone => (
                      <option key={tone.value} value={tone.value}>
                        {tone.emoji} {tone.label}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleAction('tone')}
                    disabled={loading || !isConfigured}
                    className={`w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed ${
                      selectedAction === 'tone'
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
                        : 'bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white'
                    }`}
                  >
                    {loading && activeAction === 'tone' ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Changing tone...
                      </div>
                    ) : (
                      'Change Tone'
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Custom Prompt */}
          <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl border border-indigo-200/50 dark:border-indigo-800/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <MessageSquare className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Custom AI Prompt</h3>
              {selectedAction === 'custom' && (
                <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full">
                  Selected
                </span>
              )}
            </div>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Enter your custom AI prompt here... Be specific about what you want the AI to do with your text."
              className="w-full h-28 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm resize-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all leading-relaxed"
            />
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {customPrompt.length}/500 characters
              </span>
              <button
                onClick={handleCustomAction}
                disabled={loading || !isConfigured || !customPrompt.trim()}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedAction === 'custom'
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
                    : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white'
                }`}
              >
                {loading && activeAction === 'custom' ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Run Custom Prompt
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="mb-6 flex items-center justify-center py-8">
              <div className="flex flex-col items-center gap-4 text-purple-600 dark:text-purple-400">
                <div className="relative">
                  <div className="w-12 h-12 border-4 border-purple-200 dark:border-purple-800 rounded-full"></div>
                  <div className="absolute top-0 left-0 w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <div className="text-center">
                  <p className="font-semibold">AI is thinking...</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedAction && `Running ${AI_ACTIONS.find(a => a.type === selectedAction)?.label}`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Result Display */}
          {result && (
            <div className="p-6 rounded-xl border border-green-200 dark:border-green-800 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 text-white">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">AI Result</h3>
                  {selectedAction && (
                    <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded-full">
                      {AI_ACTIONS.find(a => a.type === selectedAction)?.label}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="p-2 rounded-lg hover:bg-white/50 dark:hover:bg-gray-800/50 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors"
                    title="Copy to clipboard"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={clearResult}
                    className="p-2 rounded-lg hover:bg-white/50 dark:hover:bg-gray-800/50 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    title="Clear result"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-green-200/50 dark:border-green-800/50 mb-4 shadow-sm">
                <p className="text-sm text-gray-900 dark:text-white whitespace-pre-wrap leading-relaxed">
                  {result}
                </p>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleApply}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <div className="flex items-center justify-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Apply to Note
                  </div>
                </button>
                <button
                  onClick={clearResult}
                  className="px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Tips */}
          {!result && !loading && (
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200/50 dark:border-blue-800/50">
              <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Pro Tips
              </h4>
              <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                <li>• Select text in the editor to enhance specific parts</li>
                <li>• Use custom prompts for specialized tasks</li>
                <li>• Try different tones to match your writing style</li>
                <li>• Generate outlines to structure your thoughts</li>
                <li>• Selected actions are highlighted with a blue indicator</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}