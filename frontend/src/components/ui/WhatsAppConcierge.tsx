import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { useServices } from '../../hooks/useServices';
import { useProjects } from '../../hooks/usePortfolio';
import { cn } from '../../utils/cn';
import {
  buildWhatsAppUrl,
  WHATSAPP_QUICK_TOPICS,
} from '../../utils/whatsappHelper';
import {
  CONCIERGE_QUICK_QUESTIONS,
  getConciergeAiReply,
  type ConciergeAiReply,
} from '../../utils/conciergeAi';

interface WhatsAppConciergeProps {
  theme?: 'dark' | 'light';
}

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.9 11.9 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.73.98.99-3.64-.24-.37a9.88 9.88 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.9 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
  </svg>
);

interface ChatEntry {
  id: string;
  question: string;
  reply: ConciergeAiReply;
}

export const WhatsAppConcierge: React.FC<WhatsAppConciergeProps> = ({
  theme = 'dark',
}) => {
  const navigate = useNavigate();
  const { data: settings } = useSiteSettings();
  const { data: servicesData } = useServices({ page_size: 10 });
  const { data: projectsData } = useProjects({ page_size: 10 });
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'ai'>('whatsapp');
  const [aiInput, setAiInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatEntry[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDark = theme === 'dark';

  const activeWhatsApp = settings?.whatsapp || '+252 633221392';

  const defaultUrl = buildWhatsAppUrl(
    activeWhatsApp,
    "Hi InfinytTech! I'm visiting your website and would love to connect."
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  if (!defaultUrl) return null;

  const companyName = settings?.company_name || 'InfinytTech';
  const latestQuestion =
    chatHistory.length > 0
      ? chatHistory[chatHistory.length - 1].question
      : null;

  const handleAskAi = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    setAiInput('');
    const reply = getConciergeAiReply(trimmed, {
      companyName,
      email: settings?.primary_email || undefined,
      serviceNames: servicesData?.results?.map((s) => s.title) ?? [],
      projectTitles: projectsData?.results?.map((p) => p.title) ?? [],
    });
    setChatHistory((prev) => [
      ...prev.slice(-4),
      { id: `${Date.now()}`, question: trimmed, reply },
    ]);
  };

  const handleClearChat = () => {
    setChatHistory([]);
  };

  const handleNavigateAction = (action: 'scope' | 'work') => {
    setIsOpen(false);
    if (action === 'scope') {
      const el = document.getElementById('scope-estimator');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        navigate('/services#scope-estimator');
      }
      return;
    }
    navigate('/work');
  };

  const handoffWhatsAppUrl =
    buildWhatsAppUrl(
      activeWhatsApp,
      latestQuestion
        ? `Hi ${companyName}! I asked your site assistant: "${latestQuestion}" and would like to chat more.`
        : undefined
    ) || defaultUrl;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {/* Mini Customer Care Card */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="WhatsApp Customer Care"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            style={{ transformOrigin: 'bottom right' }}
            className={cn(
              'w-[310px] sm:w-[340px] rounded-2xl border overflow-hidden shadow-2xl',
              isDark
                ? 'bg-[#121417] border-[#262A33] shadow-black/60'
                : 'bg-white border-slate-200 shadow-slate-300/60'
            )}
          >
          {/* Card Header */}
          <div className="bg-emerald-600 text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">
                  {companyName} Care
                </p>
                <p className="text-[11px] text-emerald-100 flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse" />
                  Let&apos;s connect on WhatsApp
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close WhatsApp chat card"
              className="p-1 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tab Switcher */}
          <div
            className={cn(
              'grid grid-cols-2 p-1.5 gap-1 border-b',
              isDark
                ? 'bg-[#0E1013] border-[#23262D]'
                : 'bg-slate-100 border-slate-200'
            )}
          >
            <button
              type="button"
              onClick={() => setActiveTab('whatsapp')}
              className={cn(
                'flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
                activeTab === 'whatsapp'
                  ? 'bg-emerald-600 text-white'
                  : isDark
                  ? 'text-slate-400 hover:text-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ai')}
              className={cn(
                'flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
                activeTab === 'ai'
                  ? isDark
                    ? 'bg-amber-500 text-black'
                    : 'bg-amber-500 text-black'
                  : isDark
                  ? 'text-slate-400 hover:text-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              )}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ask AI
            </button>
          </div>

          {/* Card Body */}
          {activeTab === 'whatsapp' ? (
            <div className="p-4 space-y-3">
              <div
                className={cn(
                  'p-3 rounded-xl text-xs leading-relaxed border',
                  isDark
                    ? 'bg-[#181B20] border-[#23262D] text-slate-300'
                    : 'bg-slate-50 border-slate-200/80 text-slate-600'
                )}
              >
                Hi there! Have a project idea or need a quick answer? Pick a topic
                below to chat directly with our team.
              </div>

              <div className="space-y-1.5">
                {WHATSAPP_QUICK_TOPICS.map((topic, idx) => {
                  const topicUrl = buildWhatsAppUrl(
                    activeWhatsApp,
                    topic.message
                  );
                  if (!topicUrl) return null;
                  return (
                    <motion.a
                      key={topic.id}
                      href={topicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: prefersReducedMotion ? 0 : idx * 0.045,
                        duration: 0.2,
                      }}
                      whileHover={prefersReducedMotion ? undefined : { x: 2 }}
                      className={cn(
                        'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-colors',
                        isDark
                          ? 'bg-[#0B0D0F] border-[#23262D] text-slate-200 hover:border-emerald-500/60 hover:text-emerald-400'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-500 hover:text-emerald-700'
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        {topic.label}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                    </motion.a>
                  );
                })}
              </div>

              <a
                href={defaultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {/* Quick Prompts */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-secondary-text">
                  Quick Topics
                </span>
                {chatHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearChat}
                    className="inline-flex items-center gap-1 text-[10px] font-medium text-secondary-text hover:text-primary-text cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CONCIERGE_QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleAskAi(q)}
                    className={cn(
                      'text-[11px] font-medium px-2.5 py-1 rounded-lg border transition-colors text-left cursor-pointer',
                      isDark
                        ? 'bg-[#0B0D0F] border-[#23262D] text-slate-300 hover:border-amber-500/60 hover:text-amber-400'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-500 hover:text-amber-700'
                    )}
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Conversation Thread */}
              <div className="max-h-[210px] overflow-y-auto space-y-2.5 pr-0.5">
                {chatHistory.length === 0 ? (
                  <div
                    className={cn(
                      'p-3 rounded-xl text-xs leading-relaxed border flex items-start gap-2.5',
                      isDark
                        ? 'bg-[#181B20] border-[#23262D] text-slate-300'
                        : 'bg-slate-50 border-slate-200/80 text-slate-600'
                    )}
                  >
                    <div className="w-6 h-6 rounded-lg bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                    <p>
                      Hi! I&apos;m the {companyName} Assistant. Ask about our
                      services, MVP timelines, case studies, or cloud &amp; AI
                      capabilities.
                    </p>
                  </div>
                ) : (
                  chatHistory.map((entry) => (
                    <motion.div
                      key={entry.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-2"
                    >
                      {/* User Bubble */}
                      <div className="flex justify-end">
                        <span className="inline-block max-w-[85%] px-3 py-1.5 rounded-xl rounded-br-sm bg-amber-500 text-black text-xs font-medium">
                          {entry.question}
                        </span>
                      </div>

                      {/* Assistant Bubble */}
                      <div
                        className={cn(
                          'p-3 rounded-xl rounded-bl-sm border space-y-2 text-xs',
                          isDark
                            ? 'bg-[#181B20] border-[#23262D] text-slate-200'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        )}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-500">
                          <Bot className="w-3 h-3" />
                          {companyName} AI
                        </div>
                        <p className="leading-relaxed">{entry.reply.answer}</p>
                        {entry.reply.recommendedStack &&
                          entry.reply.recommendedStack.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {entry.reply.recommendedStack.map((tech) => (
                                <span
                                  key={tech}
                                  className={cn(
                                    'text-[10px] px-2 py-0.5 rounded border',
                                    isDark
                                      ? 'bg-[#0B0D0F] border-[#262A33] text-slate-300'
                                      : 'bg-white border-slate-200 text-slate-700'
                                  )}
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          {entry.reply.suggestedAction !== 'whatsapp' && (
                            <button
                              type="button"
                              onClick={() =>
                                handleNavigateAction(
                                  entry.reply.suggestedAction === 'work'
                                    ? 'work'
                                    : 'scope'
                                )
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-500 hover:text-amber-400 cursor-pointer"
                            >
                              {entry.reply.suggestedAction === 'work'
                                ? 'View Case Studies'
                                : 'Open Scope Estimator'}
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          <a
                            href={handoffWhatsAppUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-500 hover:text-emerald-400"
                          >
                            Continue on WhatsApp
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
                <div ref={chatEndRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskAi(aiInput);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Ask a quick question..."
                  className={cn(
                    'flex-1 px-3 py-2 rounded-xl border text-xs outline-none transition-colors',
                    isDark
                      ? 'bg-[#0B0D0F] border-[#23262D] text-white placeholder:text-slate-500 focus:border-amber-500/60'
                      : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-amber-500'
                  )}
                />
                <button
                  type="submit"
                  disabled={!aiInput.trim()}
                  aria-label="Send question"
                  className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Pill */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Open WhatsApp customer care"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.2 }}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.04, y: -2 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
        className={cn(
          'group inline-flex items-center gap-2.5 px-4 py-3 rounded-full border shadow-xl transition-colors duration-200 cursor-pointer',
          isDark
            ? 'bg-[#121417]/95 border-[#2A2F3A] text-white shadow-black/50 hover:border-emerald-500/60'
            : 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-300/60 hover:border-emerald-500'
        )}
      >
        <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-emerald-500 text-white shrink-0">
          <WhatsAppIcon className="w-4 h-4" />
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#121417] animate-pulse" />
        </span>
        <span className="text-xs font-semibold tracking-wide pr-0.5 hidden sm:inline">
          Let&apos;s Connect
        </span>
      </motion.button>
    </div>
  );
};

export default WhatsAppConcierge;
