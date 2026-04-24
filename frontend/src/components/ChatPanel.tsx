import React, { useRef, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addMessage, setLoading, setHighlightedFields, clearHighlights } from '../store/chatSlice';
import { updateFromAI } from '../store/interactionSlice';
import { sendChatMessage, ChatMessage } from '../api/client';

const TOOL_COLORS: Record<string, { bg: string; color: string; label: string }> = {
  log_interaction:         { bg: '#dcfce7', color: '#166534', label: '🔧 log_interaction' },
  edit_interaction:        { bg: '#fef3c7', color: '#92400e', label: '✏️ edit_interaction' },
  search_hcp:              { bg: '#ede9fe', color: '#5b21b6', label: '🔍 search_hcp' },
  get_interaction_history: { bg: '#dbeafe', color: '#1e40af', label: '📋 get_history' },
  suggest_next_action:     { bg: '#fce7f3', color: '#9d174d', label: '💡 suggest_next_action' },
};

const QUICK_PROMPTS = [
  { label: '🔍 Search HCP',  text: 'Search for Dr. Priya Sharma' },
  { label: '📋 History',     text: 'Show past interactions for Dr. Priya Sharma' },
  { label: '💡 Suggest',     text: 'Suggest next action for Dr. Priya Sharma, last sentiment was Positive, discussed Product-X' },
  { label: '✏️ Edit',        text: 'Edit interaction 1, change sentiment to Positive' },
];

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', gap: 5, padding: '12px 14px', alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: '50%',
          background: '#6366f1', opacity: 0.7,
          animation: `typingBounce 1.2s ease-in-out infinite`,
          animationDelay: `${i * 0.18}s`,
        }} />
      ))}
    </div>
  );
}

export default function ChatPanel() {
  const dispatch = useAppDispatch();
  const { messages, isLoading } = useAppSelector(s => s.chat);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const getHistory = (): ChatMessage[] =>
    messages
      .filter(m => m.id !== 'init')
      .slice(-8)
      .map(m => ({ role: m.role, content: m.text }));

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    setInput('');
    dispatch(addMessage({ role: 'user', text }));
    dispatch(setLoading(true));

    try {
      const history = getHistory();
      const res = await sendChatMessage(text, history);
      const { reply, formUpdates, tool_used } = res.data;

      if (formUpdates && Object.keys(formUpdates).length > 0) {
        dispatch(updateFromAI(formUpdates));
        const updatedKeys = Object.keys(formUpdates).filter(k => formUpdates[k]);
        dispatch(setHighlightedFields(updatedKeys));
        setTimeout(() => dispatch(clearHighlights()), 2000);
      }

      dispatch(addMessage({ role: 'assistant', text: reply, tool_used }));
    } catch (err: any) {
      dispatch(addMessage({
        role: 'assistant',
        text: 'Could not reach the backend. Make sure FastAPI is running on port 8000.',
        tool_used: null,
      }));
    } finally {
      dispatch(setLoading(false));
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <style>{`
        @keyframes typingBounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        .chat-scroll::-webkit-scrollbar { width: 4px; }
        .chat-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 99px; }
        .msg-user {
          background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af;
          border-radius: 14px 14px 4px 14px; padding: 10px 14px;
          font-size: 13.5px; line-height: 1.6; max-width: 90%;
          align-self: flex-end; white-space: pre-wrap; word-break: break-word;
        }
        .msg-ai {
          background: #f0fdf4; border: 1px solid #bbf7d0; color: #14532d;
          border-radius: 14px 14px 14px 4px; padding: 10px 14px;
          font-size: 13.5px; line-height: 1.6; max-width: 95%;
          align-self: flex-start; white-space: pre-wrap; word-break: break-word;
        }
        .quick-btn:hover { background: #e0e7ff !important; }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#f8fafc' }}>

        {/* Header */}
        <div style={{
          padding: '14px 16px', borderBottom: '1px solid #e2e8f0',
          background: '#fff', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, flexShrink: 0,
          }}>🤖</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>AI Assistant</div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>LangGraph · gemma2-9b-it via Groq</div>
          </div>
          <div style={{
            width: 9, height: 9, borderRadius: '50%',
            background: isLoading ? '#f59e0b' : '#10b981',
            boxShadow: isLoading ? '0 0 0 3px #fef3c7' : '0 0 0 3px #d1fae5',
            transition: 'all 0.3s',
          }} />
        </div>

        {/* Messages */}
        <div className="chat-scroll" style={{
          flex: 1, overflowY: 'auto', padding: '14px 12px',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          {messages.map(msg => (
            <div key={msg.id} style={{
              display: 'flex', flexDirection: 'column',
              alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: 3,
            }}>
              {msg.role === 'assistant' && msg.tool_used && TOOL_COLORS[msg.tool_used] && (
                <span style={{
                  fontSize: 10, fontWeight: 700, padding: '2px 9px', borderRadius: 99,
                  background: TOOL_COLORS[msg.tool_used].bg,
                  color: TOOL_COLORS[msg.tool_used].color,
                  border: `1px solid ${TOOL_COLORS[msg.tool_used].color}33`,
                  letterSpacing: '0.04em',
                }}>
                  {TOOL_COLORS[msg.tool_used].label}
                </span>
              )}
              <div className={msg.role === 'user' ? 'msg-user' : 'msg-ai'}>
                {msg.text}
              </div>
              <div style={{ fontSize: 10, color: '#94a3b8', padding: '0 4px' }}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}

          {isLoading && (
            <div style={{ alignSelf: 'flex-start' }}>
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '14px 14px 14px 4px' }}>
                <TypingIndicator />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Quick prompts */}
        <div style={{
          padding: '8px 10px 4px', borderTop: '1px solid #f1f5f9',
          display: 'flex', gap: 5, flexWrap: 'wrap', background: '#fff', flexShrink: 0,
        }}>
          {QUICK_PROMPTS.map(p => (
            <button key={p.label} className="quick-btn"
              onClick={() => setInput(p.text)}
              style={{
                padding: '3px 9px', borderRadius: 99,
                border: '1px solid #c7d2fe', background: '#eef2ff',
                color: '#4338ca', fontSize: 11, cursor: 'pointer',
                fontFamily: "'Inter',sans-serif", fontWeight: 500,
              }}>
              {p.label}
            </button>
          ))}
        </div>

        {/* Input */}
        <div style={{
          padding: '10px 10px 12px', borderTop: '1px solid #e2e8f0',
          background: '#fff', display: 'flex', gap: 8, alignItems: 'flex-end', flexShrink: 0,
        }}>
          <textarea
            ref={inputRef}
            rows={2}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='Describe your interaction... e.g. "Met Dr. Priya Sharma, discussed Product-X, positive sentiment, shared brochure"'
            style={{
              flex: 1, padding: '9px 12px', border: '1.5px solid #e2e8f0',
              borderRadius: 10, fontSize: 12.5, resize: 'none',
              fontFamily: "'Inter',sans-serif", color: '#1e293b',
              lineHeight: 1.55, outline: 'none',
            }}
            onFocus={e => (e.target.style.borderColor = '#6366f1')}
            onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            style={{
              width: 40, height: 40, borderRadius: 10, flexShrink: 0,
              background: isLoading || !input.trim()
                ? '#e2e8f0'
                : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              border: 'none', cursor: 'pointer',
              color: isLoading || !input.trim() ? '#94a3b8' : '#fff',
              fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s',
            }}>
            {isLoading ? '⏳' : '↑'}
          </button>
        </div>
      </div>
    </>
  );
}