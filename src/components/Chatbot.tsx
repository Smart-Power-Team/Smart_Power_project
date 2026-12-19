import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Trash2, Bot, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ChatMessage } from '../types';
import { apiFetch } from '../lib/api';
import {
  isSupabaseConfigured,
  fetchSupabaseChatHistory,
  saveSupabaseChatMessage,
  clearSupabaseChatHistory,
} from '../lib/supabase';

export const Chatbot: React.FC = () => {
  const { lang, t, user, clientKeyId } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const activeUserId = user?.id || clientKeyId;

  // Load persisted history from Supabase (if configured) and Express DB
  useEffect(() => {
    let mounted = true;
    async function loadHistory() {
      try {
        if (isSupabaseConfigured) {
          const supaMsgs = await fetchSupabaseChatHistory(activeUserId);
          if (mounted && supaMsgs && supaMsgs.length > 0) {
            setMessages(supaMsgs);
            return;
          }
        }
        const res = await apiFetch<{ messages: ChatMessage[] }>(
          `/api/chat/history?userId=${encodeURIComponent(activeUserId)}`
        );
        if (mounted) {
          setMessages(res.messages || []);
        }
      } catch {
        // ignore load failure
      }
    }
    loadHistory();
    return () => {
      mounted = false;
    };
  }, [activeUserId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || isTyping) return;

    setErrorMsg(null);
    if (!textOverride) setInput('');

    const optimisticUser: ChatMessage = {
      id: `temp_${Date.now()}`,
      userId: activeUserId,
      role: 'user',
      content: trimmed,
      direction: /[\u0600-\u06FF]/.test(trimmed) ? 'rtl' : 'ltr',
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);
    setIsTyping(true);

    try {
      const res = await apiFetch<{
        userMessage: ChatMessage;
        assistantMessage: ChatMessage;
      }>('/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          userId: activeUserId,
          message: trimmed,
          lang,
        }),
      });

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUser.id),
        res.userMessage,
        res.assistantMessage,
      ]);

      if (isSupabaseConfigured) {
        saveSupabaseChatMessage(
          activeUserId,
          'user',
          res.userMessage.content,
          res.userMessage.direction
        );
        saveSupabaseChatMessage(
          activeUserId,
          'assistant',
          res.assistantMessage.content,
          res.assistantMessage.direction
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach assistant.';
      setErrorMsg(msg);
      setMessages((prev) => prev.filter((m) => m.id !== optimisticUser.id));
    } finally {
      setIsTyping(false);
    }
  };

  const handleClear = async () => {
    setErrorMsg(null);
    setMessages([]);
    await apiFetch(`/api/chat/history?userId=${encodeURIComponent(activeUserId)}`, {
      method: 'DELETE',
    }).catch(() => {});
    if (isSupabaseConfigured) {
      await clearSupabaseChatHistory(activeUserId);
    }
  };

  const quickPrompts =
    lang === 'ar'
      ? [
          'كيف أقلل فاتورة الكهرباء هذا الشهر؟',
          'ما هي الأجهزة الأكثر استهلاكاً للطاقة؟',
        ]
      : [
          'How can I reduce my monthly bill?',
          'Which home appliance uses the most power?',
        ];

  return (
    <div className="fixed bottom-5 right-5 z-50" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Floating Chat Window */}
      {isOpen && (
        <div
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[390px] h-[520px] max-h-[75vh] rounded-2xl border flex flex-col overflow-hidden transition-colors"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Chat Header */}
          <div
            className="px-4 py-3.5 border-b flex items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3
                  className="text-sm font-bold truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {t('SmartPower Assistant', 'مساعد سمارت باور')}
                </h3>
                <p
                  className="text-xs truncate"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t('Arabic & English Energy Advisor', 'مستشار الطاقة بالعربية والإنجليزية')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  title={t('Clear conversation', 'مسح المحادثة')}
                  className="p-2 rounded-lg transition-colors cursor-pointer hover:opacity-80"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title={t('Close chat', 'إغلاق المحادثة')}
                className="p-2 rounded-lg transition-colors cursor-pointer hover:opacity-80"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Message History */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            {messages.length === 0 && !isTyping && (
              <div className="py-6 space-y-4">
                <div
                  className="p-4 rounded-xl border text-sm leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {t(
                    'Ask me anything about your home electricity usage, appliance efficiency, or Egyptian tariff savings in English or Arabic.',
                    'اسألني عن استهلاك الكهرباء في منزلك، كفاءة الأجهزة، أو طرق توفير الفاتورة بالعربية أو الإنجليزية.'
                  )}
                </div>

                <div className="space-y-2">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="w-full text-start px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    dir={msg.direction}
                    className="max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap"
                    style={{
                      backgroundColor: isUser ? 'var(--accent)' : 'var(--bg-surface)',
                      color: isUser ? 'var(--accent-fg)' : 'var(--text-primary)',
                      border: isUser ? 'none' : '1px solid var(--border-subtle)',
                    }}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex justify-start">
                <div
                  className="px-4 py-2.5 rounded-2xl border flex items-center gap-2 text-xs"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: 'var(--accent)' }} />
                  <span>{t('Thinking...', 'جاري الكتابة...')}</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                className="p-3 rounded-xl border text-xs"
                style={{
                  backgroundColor: 'var(--status-danger-bg)',
                  borderColor: 'var(--status-danger)',
                  color: 'var(--status-danger)',
                }}
              >
                {errorMsg}
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t flex items-center gap-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              dir="auto"
              placeholder={t('Ask in Arabic or English...', 'اكتب سؤالك بالعربية أو الإنجليزية...')}
              className="flex-1 px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label={t('Send message', 'إرسال')}
              className="p-2.5 rounded-xl transition-opacity disabled:opacity-40 cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-fg)',
              }}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={t('Open AI Assistant', 'فتح المساعد الذكي')}
          className="h-14 px-5 rounded-full font-bold text-sm flex items-center gap-2.5 shadow-lg transition-transform hover:scale-[1.03] cursor-pointer"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-fg)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {isOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
          <span>{t('AI Assistant', 'المساعد الذكي')}</span>
        </button>
      </div>
    </div>
  );
};
