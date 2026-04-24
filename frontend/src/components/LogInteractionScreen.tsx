import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { updateField, resetForm, setSaving, setSavedId } from '../store/interactionSlice';
import { createInteraction } from '../api/client';
import ChatPanel from './ChatPanel';

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em',
      color: '#94a3b8', textTransform: 'uppercase' as const,
      margin: '20px 0 12px', paddingBottom: 6,
      borderBottom: '1px solid #f1f5f9',
    }}>
      {children}
    </div>
  );
}

const inputBase = (highlighted: boolean): React.CSSProperties => ({
  width: '100%', padding: '9px 12px',
  border: highlighted ? '1.5px solid #6366f1' : '1.5px solid #e2e8f0',
  borderRadius: 8, fontSize: 13,
  fontFamily: "'Inter', sans-serif",
  color: '#1e293b',
  background: highlighted ? '#eef2ff' : '#fff',
  outline: 'none',
  transition: 'all 0.35s ease',
  boxSizing: 'border-box' as const,
});

export default function LogInteractionScreen() {
  const dispatch = useAppDispatch();
  const form = useAppSelector(s => s.interaction);
  const { highlightedFields } = useAppSelector(s => s.chat);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const isH = (field: string) => highlightedFields.includes(field);

  const handleChange = (field: string, value: string) => {
    dispatch(updateField({ [field]: value } as any));
  };

  const handleSave = async () => {
    setSaveStatus('saving');
    dispatch(setSaving(true));
    try {
      const res = await createInteraction({
        hcp_name: form.hcpName,
        interaction_type: form.interactionType,
        date: form.date,
        time: form.time,
        attendees: form.attendees,
        topics_discussed: form.topicsDiscussed,
        materials_shared: form.materialsShared,
        samples_distributed: form.samplesDistributed,
        sentiment: form.sentiment,
        outcomes: form.outcomes,
        follow_up_actions: form.followUpActions,
      });
      dispatch(setSavedId(res.data.id));
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  return (
    <>
      <style>{`
        .form-scroll::-webkit-scrollbar { width: 6px; }
        .form-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 99px; }
        .form-scroll::-webkit-scrollbar-track { background: #f8fafc; }
        @keyframes aiFlash {
          0% { box-shadow: 0 0 0 3px #c7d2fe; }
          100% { box-shadow: 0 0 0 0px transparent; }
        }
        .ai-highlighted { animation: aiFlash 1.8s ease-out; }
        input:focus, select:focus, textarea:focus { border-color: #6366f1 !important; outline: none; }
      `}</style>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 360px',
        height: '100%',
        maxHeight: '100%',
        overflow: 'hidden',
      }}>

        {/* LEFT — Form */}
        <div
          className="form-scroll"
          style={{
            overflowY: 'auto',
            background: '#fff',
            borderRight: '1px solid #e2e8f0',
            padding: '28px 32px 60px',
            height: '100%',
            minHeight: 0,
          }}
        >
          <div style={{ marginBottom: 6 }}>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', letterSpacing: '-0.02em' }}>
              Log HCP Interaction
            </h1>
            <p style={{ fontSize: 12.5, color: '#94a3b8', marginTop: 4 }}>
              Type in the chat → AI auto-fills this form. Or fill manually.
              {form.savedId && (
                <span style={{ marginLeft: 8, color: '#10b981', fontWeight: 600 }}>
                  ✓ Saved as #{form.savedId}
                </span>
              )}
            </p>
          </div>

          <SectionTitle>Interaction Details</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: isH('hcpName') ? '#4338ca' : '#64748b', marginBottom: 5 }}>
                HCP Name {isH('hcpName') && <span style={{ fontSize: 10, background: '#eef2ff', color: '#6366f1', padding: '1px 6px', borderRadius: 99 }}>AI filled ✨</span>}
              </label>
              <input
                className={isH('hcpName') ? 'ai-highlighted' : ''}
                style={inputBase(isH('hcpName'))}
                placeholder="Search or select HCP..."
                value={form.hcpName}
                onChange={e => handleChange('hcpName', e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: isH('interactionType') ? '#4338ca' : '#64748b', marginBottom: 5 }}>
                Interaction Type {isH('interactionType') && <span style={{ fontSize: 10, background: '#eef2ff', color: '#6366f1', padding: '1px 6px', borderRadius: 99 }}>AI filled ✨</span>}
              </label>
              <select
                className={isH('interactionType') ? 'ai-highlighted' : ''}
                style={inputBase(isH('interactionType'))}
                value={form.interactionType}
                onChange={e => handleChange('interactionType', e.target.value)}
              >
                {['Meeting', 'Phone Call', 'Email', 'Conference'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: isH('date') ? '#4338ca' : '#64748b', marginBottom: 5 }}>
                Date {isH('date') && <span style={{ fontSize: 10, background: '#eef2ff', color: '#6366f1', padding: '1px 6px', borderRadius: 99 }}>AI filled ✨</span>}
              </label>
              <input
                type="date"
                className={isH('date') ? 'ai-highlighted' : ''}
                style={inputBase(isH('date'))}
                value={form.date}
                onChange={e => handleChange('date', e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: isH('time') ? '#4338ca' : '#64748b', marginBottom: 5 }}>
                Time {isH('time') && <span style={{ fontSize: 10, background: '#eef2ff', color: '#6366f1', padding: '1px 6px', borderRadius: 99 }}>AI filled ✨</span>}
              </label>
              <input
                type="time"
                className={isH('time') ? 'ai-highlighted' : ''}
                style={inputBase(isH('time'))}
                value={form.time}
                onChange={e => handleChange('time', e.target.value)}
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: isH('attendees') ? '#4338ca' : '#64748b', marginBottom: 5 }}>
                Attendees {isH('attendees') && <span style={{ fontSize: 10, background: '#eef2ff', color: '#6366f1', padding: '1px 6px', borderRadius: 99 }}>AI filled ✨</span>}
              </label>
              <input
                className={isH('attendees') ? 'ai-highlighted' : ''}
                style={inputBase(isH('attendees'))}
                placeholder="Enter names or search..."
                value={form.attendees}
                onChange={e => handleChange('attendees', e.target.value)}
              />
            </div>
          </div>

          <SectionTitle>Discussion</SectionTitle>
          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: isH('topicsDiscussed') ? '#4338ca' : '#64748b', marginBottom: 5 }}>
              Topics Discussed {isH('topicsDiscussed') && <span style={{ fontSize: 10, background: '#eef2ff', color: '#6366f1', padding: '1px 6px', borderRadius: 99 }}>AI filled ✨</span>}
            </label>
            <textarea
              className={isH('topicsDiscussed') ? 'ai-highlighted' : ''}
              style={{ ...inputBase(isH('topicsDiscussed')), resize: 'vertical', minHeight: 90 }}
              placeholder="Enter key discussion points..."
              value={form.topicsDiscussed}
              rows={3}
              onChange={e => handleChange('topicsDiscussed', e.target.value)}
            />
          </div>
          <div style={{ marginTop: 6 }}>
            <button style={{
              background: 'none', border: 'none', color: '#6366f1',
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
              fontFamily: "'Inter',sans-serif",
            }}>
              🎙️ Summarize from Voice Note (Requires Consent)
            </button>
          </div>

          <SectionTitle>Materials & Samples Distributed</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: isH('materialsShared') ? '#4338ca' : '#64748b', marginBottom: 5 }}>
                Materials Shared {isH('materialsShared') && <span style={{ fontSize: 10, background: '#eef2ff', color: '#6366f1', padding: '1px 6px', borderRadius: 99 }}>AI filled ✨</span>}
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className={isH('materialsShared') ? 'ai-highlighted' : ''}
                  style={{ ...inputBase(isH('materialsShared')), flex: 1 }}
                  placeholder="Brochures, studies..."
                  value={form.materialsShared}
                  onChange={e => handleChange('materialsShared', e.target.value)}
                />
                <button style={{
                  padding: '0 10px', borderRadius: 8, border: '1.5px solid #e2e8f0',
                  background: '#f8fafc', fontSize: 11.5, color: '#64748b',
                  cursor: 'pointer', fontFamily: "'Inter',sans-serif", whiteSpace: 'nowrap',
                }}>🔍 Add</button>
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: isH('samplesDistributed') ? '#4338ca' : '#64748b', marginBottom: 5 }}>
                Samples Distributed {isH('samplesDistributed') && <span style={{ fontSize: 10, background: '#eef2ff', color: '#6366f1', padding: '1px 6px', borderRadius: 99 }}>AI filled ✨</span>}
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className={isH('samplesDistributed') ? 'ai-highlighted' : ''}
                  style={{ ...inputBase(isH('samplesDistributed')), flex: 1 }}
                  placeholder="No samples added..."
                  value={form.samplesDistributed}
                  onChange={e => handleChange('samplesDistributed', e.target.value)}
                />
                <button style={{
                  padding: '0 10px', borderRadius: 8, border: '1.5px solid #e2e8f0',
                  background: '#f8fafc', fontSize: 11.5, color: '#64748b',
                  cursor: 'pointer', fontFamily: "'Inter',sans-serif", whiteSpace: 'nowrap',
                }}>+ Add</button>
              </div>
            </div>
          </div>

          <SectionTitle>Observed / Inferred HCP Sentiment</SectionTitle>
          <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
            {([
              { val: 'Positive', emoji: '😊', color: '#10b981', bg: '#d1fae5' },
              { val: 'Neutral',  emoji: '😐', color: '#f59e0b', bg: '#fef3c7' },
              { val: 'Negative', emoji: '😞', color: '#ef4444', bg: '#fee2e2' },
            ] as const).map(({ val, emoji, color, bg }) => (
              <label key={val} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                cursor: 'pointer', fontSize: 13,
                color: form.sentiment === val ? color : '#64748b',
                fontWeight: form.sentiment === val ? 600 : 400,
                padding: '5px 10px', borderRadius: 8,
                background: form.sentiment === val ? bg : 'transparent',
                border: form.sentiment === val ? `1px solid ${color}44` : '1px solid transparent',
                transition: 'all 0.2s',
              }}>
                <input
                  type="radio" name="sentiment" value={val}
                  checked={form.sentiment === val}
                  onChange={() => handleChange('sentiment', val)}
                  style={{ accentColor: color }}
                />
                {emoji} {val}
              </label>
            ))}
            {isH('sentiment') && (
              <span style={{ fontSize: 11, color: '#6366f1', fontWeight: 600 }}>AI filled ✨</span>
            )}
          </div>

          <SectionTitle>Outcomes & Follow-up Actions</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: isH('outcomes') ? '#4338ca' : '#64748b', marginBottom: 5 }}>
                Outcomes {isH('outcomes') && <span style={{ fontSize: 10, background: '#eef2ff', color: '#6366f1', padding: '1px 6px', borderRadius: 99 }}>AI filled ✨</span>}
              </label>
              <textarea
                className={isH('outcomes') ? 'ai-highlighted' : ''}
                style={{ ...inputBase(isH('outcomes')), resize: 'vertical', minHeight: 90 }}
                placeholder="Key outcomes or agreements..."
                value={form.outcomes}
                rows={3}
                onChange={e => handleChange('outcomes', e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: isH('followUpActions') ? '#4338ca' : '#64748b', marginBottom: 5 }}>
                Follow-up Actions {isH('followUpActions') && <span style={{ fontSize: 10, background: '#eef2ff', color: '#6366f1', padding: '1px 6px', borderRadius: 99 }}>AI filled ✨</span>}
              </label>
              <textarea
                className={isH('followUpActions') ? 'ai-highlighted' : ''}
                style={{ ...inputBase(isH('followUpActions')), resize: 'vertical', minHeight: 90 }}
                placeholder="Recommended next actions..."
                value={form.followUpActions}
                rows={3}
                onChange={e => handleChange('followUpActions', e.target.value)}
              />
            </div>
          </div>

          {/* Save Bar */}
          <div style={{
            marginTop: 28,
            paddingTop: 14,
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            gap: 10,
            alignItems: 'center',
            paddingBottom: 20,
          }}>
            <button
              onClick={handleSave}
              disabled={saveStatus === 'saving'}
              style={{
                padding: '11px 30px',
                background: saveStatus === 'saved'
                  ? 'linear-gradient(135deg,#10b981,#059669)'
                  : saveStatus === 'error'
                  ? 'linear-gradient(135deg,#ef4444,#dc2626)'
                  : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                color: '#fff', border: 'none', borderRadius: 10,
                fontSize: 14, fontWeight: 600, cursor: 'pointer',
                fontFamily: "'Inter',sans-serif", transition: 'all 0.3s',
              }}
            >
              {saveStatus === 'saving' ? '⏳ Saving...'
                : saveStatus === 'saved' ? '✓ Saved!'
                : saveStatus === 'error' ? '✗ Error — retry'
                : 'Save Interaction'}
            </button>
            <button
              onClick={() => dispatch(resetForm())}
              style={{
                padding: '11px 22px', background: '#f8fafc',
                color: '#64748b', border: '1.5px solid #e2e8f0',
                borderRadius: 10, fontSize: 14, cursor: 'pointer',
                fontFamily: "'Inter',sans-serif",
              }}
            >
              Clear Form
            </button>
            {form.lastSaved && (
              <span style={{ fontSize: 12, color: '#94a3b8' }}>
                Last saved at {form.lastSaved}
              </span>
            )}
          </div>

        </div>

        {/* RIGHT — Chat */}
        <ChatPanel />
      </div>
    </>
  );
}