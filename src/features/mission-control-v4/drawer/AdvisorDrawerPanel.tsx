/**
 * AdvisorDrawerPanel.tsx — S127
 *
 * compact  — status, primary CTA, secondary actions, chat behind toggle
 * expanded — status, primary CTA, secondary actions, chat zone immediately visible
 *
 * Chat zone now wired to farsight-advisor-chat edge function.
 * Blaze receives current opportunity + locked decisions as context.
 * Multi-turn conversation history maintained in component state.
 */
import React, { useState, useRef, useEffect } from 'react';
import type { Opportunity } from '../LeftPipelineScreen';

// Farsight Supabase — hardcoded per permanent rule (no VITE_ vars)
const SUPABASE_URL = 'https://rgwqwhhhsopxfnlzlaer.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw';

interface ChatMessage {
  role: 'user' | 'blaze';
  text: string;
}

interface Props {
  selected   : Opportunity | null;
  expanded   : boolean;
  decisions  : Record<string, string>;
  onAskBlaze : () => void;
  navigate   : (path: string) => void;
}

export default function AdvisorDrawerPanel({
  selected,
  expanded,
  decisions,
  onAskBlaze,
  navigate,
}: Props) {
  const [chatOpenCompact, setChatOpenCompact] = useState(false);
  const [messages, setMessages]               = useState<ChatMessage[]>([]);
  const [input, setInput]                     = useState('');
  const [loading, setLoading]                 = useState(false);
  const [error, setError]                     = useState<string | null>(null);
  const scrollRef  = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLInputElement>(null);

  const showChat = expanded || chatOpenCompact;

  // Scroll to bottom whenever messages update
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // When opportunity changes, reset conversation
  useEffect(() => {
    setMessages([]);
    setError(null);
  }, [selected?.id]);

  const statusLabel = selected
    ? `BLAZE — ${selected.title}`
    : 'BLAZE — STANDBY';

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setError(null);

    const userMsg: ChatMessage = { role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    // Build history in Claude format (exclude last user msg — that's the new one)
    const history = messages.map(m => ({
      role: m.role === 'blaze' ? 'assistant' as const : 'user' as const,
      content: m.text,
    }));

    try {
      const resp = await fetch(`${SUPABASE_URL}/functions/v1/farsight-advisor-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON,
          'Authorization': `Bearer ${SUPABASE_ANON}`,
        },
        body: JSON.stringify({
          message: text,
          history,
          opportunityContext: selected
            ? {
                title:           selected.title,
                platform:        selected.platform,
                momentum:        selected.momentum,
                confidence:      selected.confidence,
                whyNow:          selected.whyNow,
                estimatedUpside: selected.estimatedUpside,
              }
            : null,
          decisionHistory: decisions,
        }),
      });

      if (!resp.ok) {
        throw new Error(`Request failed: ${resp.status}`);
      }

      const data = await resp.json();
      if (data.error) throw new Error(data.error);

      setMessages(prev => [...prev, { role: 'blaze', text: data.response }]);
    } catch (err: any) {
      setError('Blaze is unavailable. Check connection and try again.');
      console.error('[AdvisorDrawerPanel]', err);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleSaveTranscript() {
    try {
      if (messages.length === 0) return;
      const lines = messages.map(m =>
        `[${m.role === 'blaze' ? 'BLAZE' : 'YOU'}] ${m.text}`
      ).join('\n\n');
      const blob = new Blob([lines], { type: 'text/plain' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = `blaze_advisory_${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {}
  }

  function handleClearSession() {
    setMessages([]);
    setError(null);
    try { sessionStorage.removeItem('farsight_visitor_context'); } catch {}
  }

  return (
    <div className="mcd-advisor">

      {/* Status row */}
      <div className="mcd-advisor-status">
        <span className={`mcd-advisor-dot ${messages.length > 0 ? 'mcd-advisor-dot--active' : 'mcd-advisor-dot--idle'}`} />
        <span className="mcd-advisor-status-label">{statusLabel}</span>
      </div>

      {/* Primary CTA */}
      <button type="button" className="mcd-cta-btn is-primary" onClick={onAskBlaze}>
        <span className="mcd-cta-label">CONNECT TO BLAZE</span>
        <span className="mcd-cta-sub">Open live voice advisory</span>
      </button>

      {/* Secondary actions */}
      <div className="mcd-advisor-actions">
        {!expanded && (
          <button
            type="button"
            className="mcd-advisor-chat-toggle"
            onClick={() => setChatOpenCompact(v => !v)}
          >
            {chatOpenCompact ? 'CLOSE TEXT GUIDANCE' : 'OPEN TEXT GUIDANCE'}
          </button>
        )}
        <button
          type="button"
          className="mcd-advisor-btn"
          onClick={handleSaveTranscript}
          disabled={messages.length === 0}
        >
          SAVE TRANSCRIPT
        </button>
        <button
          type="button"
          className="mcd-advisor-btn mcd-advisor-btn--warn"
          onClick={handleClearSession}
        >
          CLEAR SESSION
        </button>
      </div>

      {/* Chat zone */}
      {showChat && (
        <div className="mcd-advisor-chat">

          {/* Message list */}
          <div className="mcd-advisor-chat-messages" ref={scrollRef}>
            {messages.length === 0 && !loading && (
              <div className="mcd-advisor-chat-empty">
                {selected
                  ? `Blaze is briefed on "${selected.title}". Ask anything.`
                  : 'Select a mission above to brief Blaze, then ask for strategic guidance.'}
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`mcd-advisor-msg ${msg.role === 'blaze' ? 'mcd-advisor-msg--blaze' : 'mcd-advisor-msg--user'}`}
              >
                {msg.role === 'blaze' && (
                  <span className="mcd-advisor-msg-label">BLAZE</span>
                )}
                <p className="mcd-advisor-msg-text">{msg.text}</p>
              </div>
            ))}

            {loading && (
              <div className="mcd-advisor-msg mcd-advisor-msg--blaze">
                <span className="mcd-advisor-msg-label">BLAZE</span>
                <div className="mcd-advisor-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}

            {error && (
              <div className="mcd-advisor-error">{error}</div>
            )}
          </div>

          {/* Input row */}
          <div className="mcd-advisor-chat-input-row">
            <input
              ref={inputRef}
              type="text"
              className="mcd-advisor-chat-input"
              placeholder={selected ? 'Ask Blaze…' : 'Select a mission first…'}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              maxLength={400}
            />
            <button
              type="button"
              className="mcd-advisor-send-btn"
              onClick={handleSend}
              disabled={loading || !input.trim()}
            >
              →
            </button>
          </div>

        </div>
      )}
    </div>
  );
}