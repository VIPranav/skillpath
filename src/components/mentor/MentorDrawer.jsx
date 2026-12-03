import { useState, useEffect, useRef, useCallback } from 'react';
import { Send, X, MessageSquare, Sparkles, Lightbulb, BookOpen, Target, HelpCircle, ChevronDown, Bot, User } from 'lucide-react';
import { Button, Card, Badge, Mascot, useToast, usePrefersReducedMotion } from '../../design';
import { api } from '../../api';
import { useMentor } from '../../layout';

const SUGGESTED_PROMPTS = [
  { icon: Target, text: "What should I learn next?", color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" },
  { icon: Lightbulb, text: "Give me a study tip", color: "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400" },
  { icon: BookOpen, text: "Explain this concept simply", color: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" },
  { icon: HelpCircle, text: "I'm stuck on a problem", color: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" },
];

export function MentorDrawer() {
  const { isOpen, close } = useMentor();
  const toast = useToast();
  const prefersReducedMotion = usePrefersReducedMotion();
  
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (isOpen && !historyLoaded) {
      loadHistory();
    }
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadHistory = async () => {
    try {
      const history = await api.getMentorHistory();
      setMessages(history.map(msg => ({
        id: msg.id || Math.random().toString(36),
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp || msg.created_at
      })));
      setHistoryLoaded(true);
    } catch (error) {
      console.error('Failed to load mentor history:', error);
    }
  };

  const sendMessage = async (text) => {
    const messageText = text || input.trim();
    if (!messageText || isStreaming) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsStreaming(true);

    const assistantMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      streaming: true
    };

    setMessages(prev => [...prev, assistantMessage]);

    try {
      await api.streamMentorChat(
        { message: messageText },
        {
          onToken: (token) => {
            setMessages(prev => prev.map(msg =>
              msg.id === assistantMessage.id
                ? { ...msg, content: msg.content + token }
                : msg
            ));
          },
          onDone: () => {
            setMessages(prev => prev.map(msg =>
              msg.id === assistantMessage.id
                ? { ...msg, streaming: false }
                : msg
            ));
            setIsStreaming(false);
          }
        }
      );
    } catch (error) {
      setMessages(prev => prev.map(msg =>
        msg.id === assistantMessage.id
          ? { ...msg, content: 'Sorry, I encountered an error. Please try again.', streaming: false, error: true }
          : msg
      ));
      setIsStreaming(false);
      toast.error('Failed to get response from mentor');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSuggestedPrompt = (prompt) => {
    sendMessage(prompt);
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div 
      className={`fixed inset-0 z-50 ${isOpen ? 'visible' : 'invisible'}`}
      role="dialog"
      aria-label="Mentor Chat"
    >
      <div 
        className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        onClick={close}
      />
      
      <div 
        className={`absolute right-0 top-0 bottom-0 w-full max-w-md bg-white dark:bg-gray-900 shadow-2xl flex flex-col transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        } ${prefersReducedMotion ? '' : ''}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <Mascot mood="friendly" size="sm" />
            <div>
              <h2 className="text-lg font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-purple-500" />
                PathUp Mentor
              </h2>
              <p className="text-xs text-green-500 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Online
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={close} className="p-2">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <Mascot mood="excited" size="lg" className="mx-auto mb-4" />
              <h3 className="text-lg font-display font-bold text-gray-900 dark:text-white mb-2">
                Hi there! 👋
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                I'm your PathUp Mentor. Ask me anything about your career journey!
              </p>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase">Try asking:</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {SUGGESTED_PROMPTS.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => handleSuggestedPrompt(prompt.text)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-all hover:scale-105 ${prompt.color}`}
                    >
                      <prompt.icon className="w-3.5 h-3.5" />
                      {prompt.text}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                message.role === 'user' 
                  ? 'bg-purple-100 dark:bg-purple-900/30' 
                  : 'bg-green-100 dark:bg-green-900/30'
              }`}>
                {message.role === 'user' ? (
                  <User className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                ) : (
                  <Bot className="w-4 h-4 text-green-600 dark:text-green-400" />
                )}
              </div>
              
              <div className={`max-w-[75%] ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
                <Card className={`p-3 ${
                  message.role === 'user'
                    ? 'bg-purple-500 text-white'
                    : message.error
                    ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                }`}>
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">
                    {message.content}
                    {message.streaming && (
                      <span className="inline-block w-2 h-4 bg-current ml-1 animate-pulse" />
                    )}
                  </p>
                </Card>
                <p className={`text-[10px] text-gray-400 mt-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                  {formatTime(message.timestamp)}
                </p>
              </div>
            </div>
          ))}
          
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything..."
                rows={1}
                className="w-full px-4 py-3 pr-12 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-800 outline-none resize-none text-sm"
                style={{ maxHeight: '120px' }}
              />
            </div>
            <Button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isStreaming}
              className="px-4 rounded-2xl"
            >
              {isStreaming ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
          
          {messages.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {SUGGESTED_PROMPTS.slice(0, 2).map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSuggestedPrompt(prompt.text)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <prompt.icon className="w-3 h-3" />
                  {prompt.text}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
