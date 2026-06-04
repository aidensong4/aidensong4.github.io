import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, X, Send, Sparkles, RefreshCcw, 
  User, Bot, ExternalLink, HelpCircle 
} from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

interface CopilotWidgetProps {
  lang: 'ko' | 'en';
  primaryColor: string;
}

export function CopilotWidget({ lang, primaryColor }: CopilotWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Default welcome templates
  const welcomeMessageKo = `안녕하세요! **FuturePath AI 커리어 코파일럿**입니다. 🤝
청소년들이 꿈을 키우고 도전할 수 있도록 돕는 스마트 멘토예요.

궁금한 내용을 물어보세요!
• "현재 지원 가능한 인턴십 알려줘"
• "청소년 웹 공모전 준비 팁이 궁금해"
• "카카오 합격 수기가 진짜인가요?"
• "포트폴리오는 어떻게 쌓기 시작해야 하나요?"`;

  const welcomeMessageEn = `Hello! I'm the **FuturePath AI Career Copilot**. 🤝
Your smart mentor for exploring careers, internships, and contests.

Ask me anything:
• "Show me active internship listings"
• "Provide advice on high school coding contests"
• "How can I kickstart my development portfolio?"`;

  // Initialize welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          role: 'model',
          content: lang === 'ko' ? welcomeMessageKo : welcomeMessageEn,
          timestamp: new Date(),
        }
      ]);
    }
  }, [lang]);

  // Scroll to bottom on updates
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Suggested quick prompts
  const quickPromptsKo = [
    { text: "인턴십 공고 볼래 💼", query: "FuturePath의 현재 지원 가능한 인턴십 공고와 마감일, 링크를 상세히 알려주세요." },
    { text: "웹 구현 공모전 정보 🏆", query: "제3회 전국 청소년 창의 웹 구현 공모전에 대한 설명과 응모 조건, 관련 후기를 추천해 주세요." },
    { text: "Figma/포트폴리오 팁 💻", query: "청소년들이 포트폴리오를 구성할 때 Figma 기획서와 웹 개발을 어떻게 기록하면 좋을지 팁을 주세요." },
  ];

  const quickPromptsEn = [
    { text: "Active Internships 💼", query: "Show me details, URL links, and deadlines of active internships on FuturePath." },
    { text: "Web Design Contest 🏆", query: "Tell me about the 3rd National Youth Creative Web Development Contest." },
    { text: "Portfolio Guide 💻", query: "Give me actionable advice on how high school students should build their tech portfolio." },
  ];

  const quickPrompts = lang === 'ko' ? quickPromptsKo : quickPromptsEn;

  // Handle message sending
  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Build simple context history for server side request
      const historyPayload = messages.slice(1).map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch('/api/copilot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
          language: lang,
        }),
      });

      if (!response.ok) {
        throw new Error('API server returned error');
      }

      const data = await response.json();
      
      setMessages(prev => [...prev, {
        role: 'model',
        content: data.reply || (lang === 'ko' ? '답변을 가져오지 못했습니다.' : 'Failed to fetch reply.'),
        timestamp: new Date(),
      }]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'model',
        content: lang === 'ko' 
          ? '⚠️ AI 서버와 일시적으로 통신이 원활하지 않습니다. 관리자 설정에서 GEMINI_API_KEY가 등록되어 있는지 학인해 주세요.' 
          : '⚠️ Temporary communication issue with the AI Copilot. Please verify that GEMINI_API_KEY is properly configured.',
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        role: 'model',
        content: lang === 'ko' ? welcomeMessageKo : welcomeMessageEn,
        timestamp: new Date(),
      }
    ]);
  };

  // Safe and craft-centric micro-markdown formatter
  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, lineIdx) => {
      // Detect simple bullet lists
      const isBullet = line.trim().startsWith('•') || line.trim().startsWith('* ') || line.trim().startsWith('-');
      let processedLine = line;
      if (isBullet) {
        processedLine = line.trim().replace(/^(•|\*|-)\s*/, '');
      }

      // Process Bold (**bold**)
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts: React.ReactNode[] = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(processedLine)) !== null) {
        const textBefore = processedLine.substring(lastIndex, match.index);
        const boldText = match[1];

        if (textBefore) parts.push(textBefore);

        // Sub-process links inside bold text or general text
        parts.push(<strong key={`bold-${match.index}`} className="font-extrabold text-slate-900">{boldText}</strong>);
        lastIndex = boldRegex.lastIndex;
      }

      if (lastIndex < processedLine.length) {
        parts.push(processedLine.substring(lastIndex));
      }

      // Render link processing [title](url) helper
      let finalContent: React.ReactNode = parts.length > 0 ? parts : processedLine;
      if (typeof finalContent === 'string' || Array.isArray(finalContent)) {
        const textString = Array.isArray(finalContent) ? finalContent.join('') : finalContent;
        const linkRegex = /\[(.*?)\]\((.*?)\)/g;
        const linkParts: React.ReactNode[] = [];
        let linkLastIndex = 0;
        let linkMatch;

        while ((linkMatch = linkRegex.exec(textString)) !== null) {
          const textBefore = textString.substring(linkLastIndex, linkMatch.index);
          const linkTitle = linkMatch[1];
          const linkUrl = linkMatch[2];

          if (textBefore) linkParts.push(textBefore);
          linkParts.push(
            <a 
              key={`link-${linkMatch.index}`} 
              href={linkUrl} 
              target="_blank" 
              rel="noreferrer" 
              className="inline-flex items-center gap-0.5 font-bold text-blue-600 hover:text-blue-800 underline hover:no-underline cursor-pointer"
            >
              {linkTitle}
              <ExternalLink size={10} className="inline" />
            </a>
          );
          linkLastIndex = linkRegex.lastIndex;
        }

        if (linkLastIndex < textString.length) {
          linkParts.push(textString.substring(linkLastIndex));
        }

        if (linkParts.length > 0) {
          finalContent = linkParts;
        }
      }

      if (isBullet) {
        return (
          <li key={lineIdx} className="ml-3.5 list-disc pl-0.5 text-xs text-slate-750 font-medium leading-relaxed mt-1">
            {finalContent}
          </li>
        );
      }

      return (
        <p key={lineIdx} className="text-xs text-slate-750 font-medium leading-relaxed min-h-[4px]">
          {finalContent}
        </p>
      );
    });
  };

  return (
    <>
      {/* Floating Sparkly AI Copilot Launcher Bubble */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 pointer-events-none">
        
        {/* Help Tip Balloon */}
        <AnimatePresence>
          {!isOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ delay: 2, duration: 0.4 }}
              className="pointer-events-auto bg-slate-900 text-white rounded-2xl px-3.5 py-1.5 shadow-xl border border-slate-800 text-[10.5px] font-bold flex items-center gap-1.5"
            >
              <Sparkles size={11} className="text-amber-400 animate-pulse" />
              <span>{lang === 'ko' ? 'AI 멘토에게 질문하기!' : 'Ask FuturePath AI Mentor!'}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Toggle Button */}
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          className="pointer-events-auto w-14 h-14 rounded-2xl shadow-2xl flex items-center justify-center text-white cursor-pointer group transition-transform active:scale-95"
          style={{ backgroundColor: primaryColor }}
          whileHover={{ scale: 1.05 }}
          id="ai-copilot-launcher"
        >
          {isOpen ? (
            <X size={20} className="transition-transform duration-250 rotate-90" />
          ) : (
            <div className="relative">
              <MessageSquare size={22} className="relative z-10 transition-transform group-hover:scale-105" />
              <div className="absolute -top-1 -right-1.5 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full animate-ping" />
              <div className="absolute -top-1 -right-1.5 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full" />
            </div>
          )}
        </motion.button>
      </div>

      {/* Main Expandable Copilot Interface Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 35, scale: 0.95 }}
            transition={{ type: 'spring', damping: 22, stiffness: 220 }}
            className="fixed bottom-22 right-5 z-50 w-[350px] sm:w-[380px] max-h-[560px] h-[80vh] bg-white border border-slate-200/90 rounded-3xl shadow-3xl overflow-hidden flex flex-col"
          >
            {/* Header branding */}
            <div 
              className="p-4 text-white flex justify-between items-center shrink-0"
              style={{ backgroundColor: primaryColor }}
            >
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center border border-white/10 animate-pulse">
                  <Sparkles size={14} className="text-amber-300" />
                </div>
                <div>
                  <h3 className="text-xs font-black tracking-tight flex items-center gap-1">
                    <span>FuturePath Copilot</span>
                    <span className="text-[8.5px] bg-white/20 px-1 py-0.2 rounded font-bold">BETA</span>
                  </h3>
                  <p className="text-[9.5px] opacity-85 font-semibold">
                    {lang === 'ko' ? 'AI 청소년 경력 & 성장 멘토' : 'AI Youth Placement Mentor'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button 
                  onClick={handleResetChat}
                  title={lang === 'ko' ? '대화 리셋' : 'Reset Conversation'}
                  className="p-1 px-1.5 rounded-md hover:bg-white/10 text-white/90 active:scale-95 cursor-pointer text-[10.5px] font-bold flex items-center gap-1"
                >
                  <RefreshCcw size={11} />
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-white active:scale-95 cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Chat Messages Body Field */}
            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/80 space-y-4">
              {messages.map((msg, index) => {
                const isModel = msg.role === 'model';
                return (
                  <div 
                    key={index} 
                    className={`flex items-start gap-2.5 ${isModel ? '' : 'flex-row-reverse'}`}
                  >
                    {/* Avatar Bubble */}
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border shadow-3xs ${
                      isModel 
                        ? 'bg-slate-900 border-slate-850 text-white' 
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}>
                      {isModel ? <Bot size={13} /> : <User size={13} />}
                    </div>

                    {/* Chat Bubble card container */}
                    <div className="max-w-[78%] flex flex-col space-y-0.5">
                      <div className={`p-3 rounded-2xl text-xs shadow-3xs ${
                        isModel 
                          ? 'bg-white border border-slate-200/60 rounded-tl-xs text-slate-800' 
                          : 'text-white rounded-tr-xs'
                      }`}
                      style={{ backgroundColor: isModel ? undefined : primaryColor }}
                      >
                        <div className="space-y-1.5 break-words">
                          {isModel ? renderFormattedText(msg.content) : msg.content}
                        </div>
                      </div>
                      <span className={`text-[8.5px] text-slate-400 font-semibold px-1 ${
                        isModel ? 'text-left' : 'text-right'
                      }`}>
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Loader response pulse */}
              {isLoading && (
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-slate-950 border border-slate-850 text-white flex items-center justify-center shrink-0 shadow-3xs">
                    <Bot size={13} />
                  </div>
                  <div className="bg-white border border-slate-200/60 rounded-2xl rounded-tl-xs p-3.5 shadow-3xs flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts & Inputs Footer Container */}
            <div className="p-3 bg-white border-t border-slate-200/90 shrink-0 space-y-2.5">
              
              {/* Suggeted Prompt Pill List */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[10.5px] whitespace-nowrap">
                {quickPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    disabled={isLoading}
                    onClick={() => handleSend(p.query)}
                    className="p-1 px-2.5 rounded-full border border-slate-200 text-slate-650 hover:border-slate-400 bg-slate-50 font-bold active:scale-95 duration-150 shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {p.text}
                  </button>
                ))}
              </div>

              {/* Message Typing Inputs Row Form */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(inputValue);
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  disabled={isLoading}
                  placeholder={
                    lang === 'ko' 
                      ? 'AI 멘토에게 하고 싶은 질문을 적으세요...' 
                      : 'Ask our AI mentor about career pathways...'
                  }
                  className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-slate-100 placeholder-slate-450 focus:outline-hidden disabled:bg-slate-50 disabled:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isLoading}
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0 active:scale-95 cursor-pointer hover:opacity-90 transition-transform disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Send size={14} />
                </button>
              </form>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
