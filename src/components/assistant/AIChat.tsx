import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, X, Bot, User, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export function AIChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', text: string }[]>([
    { role: 'assistant', text: "Hello! I'm your TechSupport+ assistant. How can I help you troubleshoot today?" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: messages.slice(-5) // Send last 5 messages for context
        }),
      });

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', text: data.text }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', text: "Sorry, I encountered an error. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Trigger Button - Always Visible */}
      <motion.button
        id="ai-chat-trigger"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed bottom-10 right-6 z-50 p-4 border-2 border-black flex items-center gap-3 transition-all",
          isOpen 
            ? "bg-blue-600 text-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]" 
            : "bg-black text-white shadow-[6px_6px_0px_0px_rgba(37,99,235,1)] hover:bg-blue-600"
        )}
      >
        <Bot className={cn("w-6 h-6", !isOpen && "text-blue-400")} />
        <span className="font-black text-[10px] uppercase tracking-widest hidden md:block">
          {isOpen ? "EXIT_ASSIST" : "Protocol Assistant"}
        </span>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="ai-chat-window"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed bottom-28 right-6 z-50 w-[90vw] md:w-[400px] h-[550px] bg-white flex flex-col border-4 border-black overflow-hidden shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]"
          >
            {/* Header */}
            <div className="bg-black p-5 text-white flex items-center justify-between border-b-4 border-black">
              <div className="flex items-center gap-3">
                <Bot className="w-6 h-6 text-blue-400" />
                <span className="font-black uppercase tracking-widest text-xs italic">ASSISTANT_ACTIVE</span>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="bg-white text-black p-1 hover:bg-blue-600 hover:text-white transition-all border-2 border-black"
                title="CLOSE_SESSION"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-6 bg-white"
              style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px', backgroundAlpha: '0.05' }}
            >
              {messages.map((m, i) => (
                <div 
                  key={i}
                  className={cn(
                    "flex flex-col max-w-[85%]",
                    m.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
                  )}
                >
                  <div className={cn(
                    "px-4 py-3 text-xs font-bold leading-relaxed",
                    m.role === 'user' 
                      ? "bg-blue-600 text-white border-2 border-black" 
                      : "bg-white text-black border-2 border-black italic"
                  )}>
                    {m.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 text-black font-black text-[10px] uppercase tracking-widest italic animate-pulse">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  Processing...
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t-4 border-black flex gap-2">
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="INPUT QUERY..."
                className="flex-1 bg-white border-2 border-black rounded-none px-4 py-2 text-xs font-black placeholder:text-gray-300 focus:outline-none focus:bg-gray-50 transition-all uppercase italic"
              />
              <button 
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="bg-black text-white px-4 py-2 border-2 border-black hover:bg-blue-600 disabled:opacity-50 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
