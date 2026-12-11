import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Bot, Sparkles, Plus, Check, ChevronDown } from 'lucide-react';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

/**
- Multilingual AI Chatbot Assistant for Atukorala Bakery & Restaurant
- Features:
- - Natural Language Understanding for English, Sinhala (සිංහල), and Singlish
- - Budget-based meal discovery (e.g., items under Rs. 500)
- - Category recommendations (Kottu, Fried Rice, Short Eats, Cakes, Dodol, Ceylon Tea)
- - Delivery inquiries across Kegalle District (fees, zones, times)
- - 1-Click "Add to Cart" interactive item cards directly inside chat bubbles
 */
export default function AIChatbot({ onAddToCart }) {
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState('en'); // 'en' | 'si' | 'singlish'
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [addedItemIds, setAddedItemIds] = useState([]);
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
      "Special Chicken Kottu",
      "Traditional Kalu Dodol",
      "Delivery fees in Kegalle"
    ],
    si: [
      "රු. 500ට අඩු කෑම මොනවද?",
      "චිකන් කොත්තු තියෙනවද?",
      "කළු දොදොල් සහ කේක්",
      "කෑගල්ල ඩිලිවරි ගාස්තු"
    ],
    singlish: [
      "500ta adu kema monawada?",
      "Cheese kottu thiyenawada?",
      "Dodol & Butter cake prices",
      "Mawanella delivery charges"
    ]
  };

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputMessage;
    if (!text.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text,
      language: language
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, language })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [
          ...prev,
          {
            id: Date.now() + 1,
            sender: 'ai',
            text: data.reply,
            language: data.language,
            recommendedItems: data.recommendedItems || []
          }
        ]);
      } else {
        throw new Error('Chat API returned error');
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: "I am having trouble connecting to the bakery server right now. Please check our menu or call our Kegalle branch at 035 222 2345.",
          language: 'en',
          recommendedItems: []
        }
      ]);
    } finally {
      setIsLoading(false);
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
    <div className="fixed bottom-5 right-5 z-50">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="relative flex items-center space-x-2.5 bg-gradient-to-r from-[#F06225] to-[#D64E12] text-white px-4 py-3 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 group border-2 border-white/30"
          aria-label="Open AI Assistant"
        >
          <div className="relative">
            <Bot className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-white animate-pulse"></span>
          </div>
          <span className="text-xs font-bold tracking-wide hidden sm:inline">Atukorala AI Concierge</span>
          <span className="bg-white/20 text-[10px] px-1.5 py-0.5 rounded font-medium">3 Langs</span>
        </button>
      )}

      {/* Main Chat Drawer / Window */}
      {isOpen && (
        <div className="w-[340px] sm:w-[380px] h-[520px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#F06225] to-[#D64E12] text-white p-3.5 flex items-center justify-between shadow-xs">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center border border-white/30">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-xs font-bold leading-tight flex items-center gap-1.5">
                  Atukorala AI Assistant
                  <Sparkles className="w-3 h-3 text-yellow-300 fill-yellow-300" />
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
                { id: 'en', label: 'English' },
                { id: 'si', label: 'සිංහල' },
                { id: 'singlish', label: 'Singlish' }
              ].map(lang => (
                <button
                  key={lang.id}
                  onClick={() => setLanguage(lang.id)}
                  className={`px-2 py-0.5 rounded-md font-semibold transition-all ${language === lang.id
                      ? 'bg-[#F06225] text-white shadow-2xs'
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
                      ? 'bg-[#F06225] text-white rounded-tr-xs'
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
                                <span className="text-[10px] font-bold text-[#F06225]">
                                  Rs. {item.price.toLocaleString()}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => handleAddItem(item)}
                              disabled={isAdded}
                              className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold shrink-0 flex items-center space-x-1 transition-all ${isAdded
                                  ? 'bg-green-600 text-white'
                                  : 'bg-orange-50 hover:bg-[#F06225] text-[#F06225] hover:text-white border border-orange-200'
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
                <div className="w-1.5 h-1.5 rounded-full bg-[#F06225] animate-bounce"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#F06225] animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#F06225] animate-bounce [animation-delay:0.4s]"></div>
                <span className="text-[10px] text-gray-400 ml-1">Atukorala AI thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Suggestions */}
          <div className="p-2 bg-white border-t border-gray-100 flex items-center space-x-1.5 overflow-x-auto">
            {quickPrompts[language]?.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="whitespace-nowrap bg-gray-100 hover:bg-orange-50 hover:text-[#F06225] text-gray-700 px-2.5 py-1 rounded-full text-[10px] font-medium border border-gray-200 transition-colors shrink-0"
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
                    : 'Ask about food, budget, or delivery...'
              }
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#F06225] focus:bg-white transition-all"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="bg-[#F06225] hover:bg-[#D64E12] disabled:opacity-50 text-white p-2 rounded-xl shadow-xs transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}