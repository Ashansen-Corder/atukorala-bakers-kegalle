import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Bot, Sparkles, Plus, Check, ChevronDown } from 'lucide-react';
import { apiRequest } from '../api';
import { getChatbotFallbackReply } from '../chatbotFallback';

/**
- Multilingual AI Chatbot Assistant for Atukorala Bakery & Restaurant
- Features:
- - Natural language support for English, Sinhala (සිංහල), Singlish, and Tamil
- - Budget-based meal discovery (e.g., items under Rs. 500)
- - Menu recommendations and delivery inquiries across Kegalle District
- - Delivery inquiries across Kegalle District (fees, zones, times)
- - 1-Click "Add to Cart" interactive item cards directly inside chat bubbles
 */
export default function AIChatbot({ onAddToCart, menuItems = [], openSignal = 0 }) {
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState('auto');
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [addedItemIds, setAddedItemIds] = useState([]);
  const pendingRequestsRef = useRef(0);
  const messageIdRef = useRef(2);
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "Ayubowan! 🙏 Welcome to Atukorala Bakery & Restaurant (Est. 1926). How can I assist you with your order in Kegalle today?",
      language: 'en',
      recommendedItems: []
    }
  ]);

  const quickPrompts = {
    en: [
      "Items under Rs. 500",
      "Do you have brownies?",
      "How much is Birthday Cake 1?",
      "Delivery fees in Kegalle"
    ],
    si: [
      "රු. 500ට අඩු කෑම මොනවද?",
      "බ්‍රව්නීස් තියෙනවද?",
      "Birthday Cake 1 කීයද?",
      "කෑගල්ල ඩිලිවරි ගාස්තු"
    ],
    singlish: [
      "500ta adu kema monawada?",
      "Brownies thiyenawada?",
      "Birthday Cake 1 kiyakda?",
      "Mawanella delivery charges"
    ],
    ta: [
      "ரூ. 500-க்கு குறைவான உணவுகள் என்ன?",
      "பிரௌனிகள் உள்ளதா?",
      "Birthday Cake 1 விலை என்ன?",
      "கேகாலை டெலிவரி கட்டணம்"
    ]
  };

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (openSignal > 0) setIsOpen(true);
  }, [openSignal]);

  const handleSendMessage = async (textToSend) => {
    const text = String(textToSend ?? inputMessage).trim();
    if (!text) return;

    const userMsg = {
      id: messageIdRef.current++,
      sender: 'user',
      text: text,
      language: language
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    pendingRequestsRef.current += 1;
    setIsLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const data = await apiRequest('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          language,
          history: messages
            .filter(message => message.sender === 'user' || message.sender === 'ai')
            .slice(-16)
            .map(message => ({
              role: message.sender === 'ai' ? 'assistant' : 'user',
              content: message.text
            }))
        })
      });
      if (typeof data?.reply !== 'string' || !data.reply.trim()) {
        throw new Error('The AI endpoint returned an invalid response.');
      }

      setIsDemoMode(false);
      setMessages(prev => [
        ...prev,
        {
          id: messageIdRef.current++,
          sender: 'ai',
          text: data.reply,
          language: data.language,
          recommendedItems: Array.isArray(data.recommendedItems) ? data.recommendedItems : []
        }
      ]);
    } catch (err) {
      console.warn('AI backend unavailable; using the local demo assistant.', err);
      let fallback;
      try {
        fallback = getChatbotFallbackReply(text, menuItems, language);
      } catch (fallbackError) {
        console.error('Local AI chatbot fallback failed.', fallbackError);
        const fallbackItems = Array.isArray(menuItems)
          ? menuItems
            .filter(item => item && typeof item.name === 'string' && Number.isFinite(Number(item.price)))
            .slice(0, 3)
          : [];
        const suggestions = fallbackItems
          .map(item => `${item.name} - Rs. ${Number(item.price).toLocaleString()}`)
          .join(', ');
        fallback = {
          reply: `I couldn't process “${text.replace(/\s+/g, ' ').slice(0, 80)}”. ${suggestions ? `You could try these menu items: ${suggestions}.` : 'Could you clarify the food category or your budget?'} Ask about a category or budget and I can narrow it down.`,
          language: language === 'auto' ? 'en' : language,
          recommendedItems: fallbackItems
        };
      }
      setIsDemoMode(true);
      setMessages(prev => [
        ...prev,
        {
          id: messageIdRef.current++,
          sender: 'ai',
          text: fallback.reply,
          language: fallback.language,
          recommendedItems: fallback.recommendedItems
        }
      ]);
    } finally {
      clearTimeout(timeoutId);
      pendingRequestsRef.current -= 1;
      setIsLoading(pendingRequestsRef.current > 0);
    }
  };

  const handleAddItem = (item) => {
    if (onAddToCart) {
      onAddToCart(item);
      setAddedItemIds(prev => [...prev, item.id]);
      setTimeout(() => {
        setAddedItemIds(prev => prev.filter(id => id !== item.id));
      }, 1500);
    }
  };

  return (
    <div className="fixed bottom-[calc(4.5rem_+_env(safe-area-inset-bottom))] right-3 z-[60] sm:right-5 lg:bottom-5">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/30 bg-gradient-to-r from-[#F66E24] to-[#D95817] p-0 text-white shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl sm:h-auto sm:w-auto sm:justify-start sm:space-x-2.5 sm:px-4 sm:py-3"
          aria-label="Open AI Assistant"
        >
          <div className="relative">
            <Bot className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-white animate-pulse"></span>
          </div>
          <span className="text-xs font-bold tracking-wide hidden sm:inline">Atukorala AI Concierge</span>
          <span className="hidden rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-medium sm:inline">4 Langs</span>
        </button>
      )}

      {/* Main Chat Drawer / Window */}
      {isOpen && (
        <div className="flex h-[min(520px,calc(100dvh_-_7rem))] w-[calc(100vw_-_1.5rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-[#e9dfd4] bg-white shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#F66E24] to-[#D95817] text-white p-3.5 flex items-center justify-between shadow-xs">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center border border-white/30">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-xs font-bold leading-tight flex items-center gap-1.5">
                  Atukorala AI Assistant
                  <Sparkles className="w-3 h-3 text-yellow-300 fill-yellow-300" />
                  {isDemoMode && (
                    <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[9px] font-medium text-orange-50">
                      Demo Mode
                    </span>
                  )}
                </h3>
                <span className="text-[10px] text-orange-100 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
                  Online • Kegalle District
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Language Selector Bar */}
          <div className="bg-orange-50/70 border-b border-orange-100 px-3 py-1.5 flex items-center justify-between text-[11px]">
            <span className="text-gray-500 font-medium">Language:</span>
            <div className="flex items-center space-x-1">
              {[
                { id: 'auto', label: 'Auto' },
                { id: 'en', label: 'English' },
                { id: 'si', label: 'සිංහල' },
                { id: 'singlish', label: 'Singlish' },
                { id: 'ta', label: 'தமிழ்' }
              ].map(lang => (
                <button
                  key={lang.id}
                  onClick={() => setLanguage(lang.id)}
                  className={`px-2 py-0.5 rounded-md font-semibold transition-all ${language === lang.id
                      ? 'bg-[#F66E24] text-white shadow-2xs'
                      : 'bg-white text-gray-600 hover:bg-orange-100 border border-orange-200'
                    }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-50/50 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-2xs ${msg.sender === 'user'
                      ? 'bg-[#F66E24] text-white rounded-tr-xs'
                      : 'bg-white text-gray-800 border border-gray-200 rounded-tl-xs'
                    }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                </div>

                {/* Interactive Recommended Items (1-Click Add to Cart) */}
                {msg.recommendedItems && msg.recommendedItems.length > 0 && (
                  <div className="mt-2 w-full max-w-[95%] space-y-1.5">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block px-1">
                      Recommended for You:
                    </span>
                    <div className="grid grid-cols-1 gap-1.5">
                      {msg.recommendedItems.map((item) => {
                        const isAdded = addedItemIds.includes(item.id);
                        return (
                          <div
                            key={item.id}
                            className="bg-white p-2 rounded-xl border border-orange-100 shadow-2xs flex items-center justify-between gap-2 hover:border-orange-300 transition-all"
                          >
                            <div className="flex items-center space-x-2 min-w-0">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-11 h-11 rounded-lg object-cover object-center shrink-0 border border-gray-100 bg-gray-50"
                              />
                              <div className="min-w-0">
                                <h4 className="font-bold text-gray-900 text-[11px] truncate">{item.name}</h4>
                                <span className="text-[10px] font-bold text-[#F66E24]">
                                  Rs. {item.price.toLocaleString()}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => handleAddItem(item)}
                              disabled={isAdded}
                              className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold shrink-0 flex items-center space-x-1 transition-all ${isAdded
                                  ? 'bg-green-600 text-white'
                                  : 'bg-orange-50 hover:bg-[#F66E24] text-[#F66E24] hover:text-white border border-orange-200'
                                }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>Added</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3 h-3" />
                                  <span>Add</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center space-x-1.5 bg-white border border-gray-200 px-3 py-2 rounded-xl w-fit shadow-2xs">
                <div className="w-1.5 h-1.5 rounded-full bg-[#F66E24] animate-bounce"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#F66E24] animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#F66E24] animate-bounce [animation-delay:0.4s]"></div>
                <span className="text-[10px] text-gray-400 ml-1">Atukorala AI thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Suggestions */}
          <div className="p-2 bg-white border-t border-gray-100 flex items-center space-x-1.5 overflow-x-auto">
            {(quickPrompts[language] || quickPrompts.en).map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="whitespace-nowrap bg-gray-100 hover:bg-orange-50 hover:text-[#F66E24] text-gray-700 px-2.5 py-1 rounded-full text-[10px] font-medium border border-gray-200 transition-colors shrink-0"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-2.5 bg-white border-t border-gray-200 flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={
                language === 'si'
                  ? 'කෑම වර්ගය හෝ අයවැය ලියන්න...'
                  : language === 'singlish'
                    ? 'Kema hari budget eka type karanna...'
                    : language === 'ta'
                      ? 'உணவு, விலை அல்லது டெலிவரி பற்றி கேளுங்கள்...'
                      : 'Ask about food, budget, or delivery...'
              }
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#F66E24] focus:bg-white transition-all"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="bg-[#F66E24] hover:bg-[#D95817] disabled:opacity-50 text-white p-2 rounded-xl shadow-xs transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}