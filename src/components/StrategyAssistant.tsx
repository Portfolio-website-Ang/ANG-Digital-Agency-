import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Bot,
  Brain,
  MessageSquarePlus,
  Send,
  User as UserIcon,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ScrollReveal } from './ScrollReveal';

export type ReasoningMode = 'fast' | 'deep';

export interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  model?: string;
}

interface StrategyAssistantProps {
  externalPrompt?: { text: string; serviceContext?: string; nonce: number } | null;
  onApplyToEnquiry: (summary: string) => void;
}

export function StrategyAssistant({
  externalPrompt,
  onApplyToEnquiry,
}: StrategyAssistantProps) {
  const { language, isRtl, copy } = useLanguage();
  const [mode, setMode] = useState<ReasoningMode>('deep');
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: copy.assistant.welcomeMessage,
      model: copy.assistant.headerTitle,
    },
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [serviceContext, setServiceContext] = useState<string | undefined>(undefined);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && (prev[0].id === 'welcome' || prev[0].id.startsWith('welcome-'))) {
        return [
          {
            id: prev[0].id,
            role: 'assistant',
            content:
              prev[0].id === 'welcome'
                ? copy.assistant.welcomeMessage
                : copy.assistant.newThreadMessage,
            model: copy.assistant.headerTitle,
          },
        ];
      }
      return prev;
    });
  }, [
    language,
    copy.assistant.welcomeMessage,
    copy.assistant.newThreadMessage,
    copy.assistant.headerTitle,
  ]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isStreaming]);

  useEffect(() => {
    if (externalPrompt && externalPrompt.text) {
      setServiceContext(externalPrompt.serviceContext);
      setInput(externalPrompt.text);
    }
  }, [externalPrompt]);

  const startNewThread = () => {
    setErrorMsg(null);
    setServiceContext(undefined);
    setMessages([
      {
        id: 'welcome-' + Date.now(),
        role: 'assistant',
        content: copy.assistant.newThreadMessage,
        model: copy.assistant.headerTitle,
      },
    ]);
  };

  const sendMessage = async (overrideText?: string) => {
    const trimmed = (overrideText ?? input).trim();
    if (!trimmed || isStreaming) return;

    setErrorMsg(null);
    if (!overrideText) setInput('');

    const historyToSend = messages
      .filter((m) => m.id !== 'welcome' && !m.id.startsWith('welcome-'))
      .map((m) => ({ role: m.role, content: m.content }));

    const userTurnId = `user-${Date.now()}`;
    const assistantTurnId = `assistant-${Date.now()}`;
    const selectedModel = mode === 'deep' ? 'gemini-4-hydrogen' : 'gemini-3.1-flash-lite';

    setMessages((prev) => [
      ...prev,
      { id: userTurnId, role: 'user', content: trimmed },
      { id: assistantTurnId, role: 'assistant', content: '', model: selectedModel },
    ]);
    setIsStreaming(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyToSend,
          mode,
          serviceContext,
          language,
        }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || `Request failed with status ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Streaming response body unavailable.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let fullReply = '';
      let resolvedModel = selectedModel;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n\n');
        buffer = lines.pop() ?? '';

        for (const block of lines) {
          const dataLine = block
            .split('\n')
            .find((line) => line.startsWith('data: '));
          if (!dataLine) continue;

          const payload = JSON.parse(dataLine.slice(6));
          if (payload.type === 'meta' && payload.model) {
            resolvedModel = payload.model;
          } else if (payload.type === 'delta' && payload.text) {
            fullReply += payload.text;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantTurnId
                  ? { ...m, content: fullReply, model: resolvedModel }
                  : m
              )
            );
          } else if (payload.type === 'error') {
            throw new Error(payload.error || 'Assistant streaming error.');
          }
        }
      }
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Unable to complete response.';
      setErrorMsg(msg);
      setMessages((prev) => prev.filter((m) => m.id !== assistantTurnId || m.content.length > 0));
    } finally {
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  const latestAssistantReply = [...messages]
    .reverse()
    .find(
      (m) =>
        m.role === 'assistant' &&
        m.id !== 'welcome' &&
        !m.id.startsWith('welcome-') &&
        m.content.trim()
    );

  return (
    <section
      id="assistant"
      className="bg-ang-section-deep relative overflow-hidden border-t border-white/[0.08] py-24 text-white"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 75% 0%, rgba(59,130,246,0.18), transparent 72%)',
        }}
      />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.42fr_0.58fr]">
          <ScrollReveal className="flex flex-col justify-between" distancePx={24}>
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-amber-300 uppercase">
                {copy.assistant.eyebrow}
              </p>
              <h2
                className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {copy.assistant.headline}
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">
                {copy.assistant.subtitle}
              </p>

              <div className="mt-7 space-y-3">
                <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  {copy.assistant.suggestedPromptsLabel}
                </p>
                <div className="flex flex-col gap-2.5">
                  {copy.assistant.starterPrompts.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => void sendMessage(item.prompt)}
                      disabled={isStreaming}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-start text-xs font-medium text-slate-200 transition-colors hover:border-amber-300/45 hover:bg-white/[0.08] disabled:opacity-50"
                    >
                      <span>{item.label}</span>
                      <ArrowUp
                        className={`h-3.5 w-3.5 shrink-0 text-amber-300 ${
                          isRtl ? '-rotate-45' : 'rotate-45'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-white/10 pt-6">
              <button
                type="button"
                onClick={startNewThread}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#35c2ee]/50 hover:text-white"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 text-[#35c2ee]" aria-hidden="true" />
                <span>{copy.assistant.newThread}</span>
              </button>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={130} distancePx={26}>
            <div className="ang-card flex h-[560px] flex-col overflow-hidden rounded-2xl shadow-[0_24px_60px_rgba(3,6,15,0.6)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#070c1b]/90 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <Bot className="h-5 w-5 text-blue-400" aria-hidden="true" />
                  <div>
                    <p className="font-display text-sm font-bold text-white">
                      {copy.assistant.headerTitle}
                    </p>
                    <p className="text-xs text-slate-400">
                      {mode === 'deep'
                        ? copy.assistant.deepModeSubtitle
                        : copy.assistant.fastModeSubtitle}
                    </p>
                  </div>
                </div>

                <div
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#080d1b] p-1"
                  role="tablist"
                  aria-label={copy.assistant.modeAria}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'fast'}
                    onClick={() => setMode('fast')}
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      mode === 'fast'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.assistant.fastBriefLabel}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'deep'}
                    onClick={() => setMode('deep')}
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      mode === 'deep'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Brain className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.assistant.deepStrategyLabel}</span>
                  </button>
                </div>
              </div>

              <div
                ref={scrollContainerRef}
                className="flex-1 space-y-4 overflow-y-auto px-5 py-5"
                aria-live="polite"
              >
                {messages.map((turn) => (
                  <div
                    key={turn.id}
                    className={`flex gap-3 ${
                      turn.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {turn.role === 'assistant' && (
                      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-blue-600/20 text-blue-300">
                        <Bot className="h-4 w-4" aria-hidden="true" />
                      </div>
                    )}

                    <div
                      className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                        turn.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'border border-white/10 bg-[#131f3f] text-slate-100'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">
                        {turn.content || (isStreaming ? copy.assistant.thinkingPlaceholder : '')}
                      </p>
                      {turn.role === 'assistant' && turn.model && (
                        <p className="mt-2 text-[11px] font-medium text-slate-400">
                          {turn.model === 'gemini-4-hydrogen'
                            ? 'Gemini Flash (Free) · Deep Thinking'
                            : turn.model === 'gemini-3.1-flash-lite'
                              ? 'Gemini Flash Lite (Free)'
                              : turn.model}
                        </p>
                      )}
                    </div>

                    {turn.role === 'user' && (
                      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/10 text-slate-200">
                        <UserIcon className="h-4 w-4" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                ))}

                {errorMsg && (
                  <div className="rounded-xl border border-red-400/30 bg-red-950/40 px-4 py-3 text-xs text-red-200">
                    {errorMsg}
                  </div>
                )}
              </div>

              {latestAssistantReply && (
                <div className="flex items-center justify-between border-t border-white/10 bg-[#0b1328] px-5 py-2.5 text-xs">
                  <span className="truncate text-slate-400">
                    {copy.assistant.copyPromptLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onApplyToEnquiry(latestAssistantReply.content.slice(0, 900))
                    }
                    className="shrink-0 whitespace-nowrap font-semibold text-blue-300 hover:text-blue-200"
                  >
                    {copy.assistant.copyToBrief}
                  </button>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 border-t border-white/10 bg-[#080d1b] p-4"
              >
                <label htmlFor="strategy-chat-input" className="sr-only">
                  {copy.assistant.inputAria}
                </label>
                <input
                  id="strategy-chat-input"
                  type="text"
                  maxLength={4000}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={copy.assistant.inputPlaceholder}
                  className="min-h-[44px] flex-1 rounded-lg border border-white/15 bg-[#0e172f] px-4 py-2.5 text-sm text-white placeholder-slate-400 outline-none transition-colors focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={isStreaming || !input.trim()}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className={`h-4 w-4 ${isRtl ? '-scale-x-100' : ''}`} aria-hidden="true" />
                  <span>{copy.assistant.send}</span>
                </button>
              </form>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
