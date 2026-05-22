import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { interviewAPI, aiAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { LANGUAGES } from '../utils/languages';

const TYPES = ['Software Engineering', 'Product Management', 'Data Science', 'General/Behavioral', 'HR'];
const LEVELS = ['Junior', 'Mid-level', 'Senior'];
const MODES = [
  { value: 'candidate', label: '🧑 Candidate Mode', desc: 'You answer AI questions' },
  { value: 'interviewer', label: '🤵 Interviewer Mode', desc: 'You ask, AI answers (role reversal)' },
  { value: 'practice', label: '📚 Practice Mode', desc: 'Study questions without timer' },
];
// LANGUAGES moved to utils/languages.js

export default function SetupInterview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    interviewType: 'Software Engineering',
    level: user?.profile?.experience || 'Mid-level',
    mode: 'candidate',
    language: user?.profile?.preferredLanguage || 'en',
    totalQuestions: 5,
    timeLimitPerQuestion: 180,
    useResume: false,
  });

  const set = (k, v) => setConfig(c => ({ ...c, [k]: v }));

  const handleStart = async () => {
    setLoading(true);
    const toastId = toast.loading('Generating questions with AI...');
    try {
      // Generate questions via AI
      const qRes = await aiAPI.generateQuestions({
        interviewType: config.interviewType,
        level: config.level,
        count: config.totalQuestions,
        language: config.language,
        useResume: config.useResume,
      });
      const questions = qRes.data.questions.map(q => ({
        questionText: q.questionText,
        category: q.category || config.interviewType,
        difficulty: q.difficulty || 'Medium',
        language: config.language,
      }));

      // Create interview session
      const ivRes = await interviewAPI.create({ ...config, questions });
      toast.success('Interview ready!', { id: toastId });
      navigate(`/interview/${ivRes.data.interview._id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create interview', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page" style={{ maxWidth: 760, padding: '32px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, letterSpacing: -1, marginBottom: 8 }}>Configure Interview</h1>
        <p style={{ color: 'var(--muted)' }}>Customize your practice session before starting.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Mode */}
        <div className="card">
          <h3 style={{ fontSize: 15, marginBottom: 16 }}>Interview Mode</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
            {MODES.map(m => (
              <div key={m.value} onClick={() => set('mode', m.value)}
                style={{
                  padding: '14px 16px', borderRadius: 'var(--radius)', cursor: 'pointer',
                  border: `1px solid ${config.mode === m.value ? 'var(--accent)' : 'var(--border)'}`,
                  background: config.mode === m.value ? 'rgba(124,106,247,0.1)' : 'var(--card2)',
                  transition: 'all 0.15s',
                }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, color: config.mode === m.value ? 'var(--accent)' : 'var(--text)' }}>
                  {m.label}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{m.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Type */}
        <div className="card">
          <h3 style={{ fontSize: 15, marginBottom: 16 }}>Interview Type</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {TYPES.map(t => (
              <div key={t} className={`chip ${config.interviewType === t ? 'active' : ''}`}
                onClick={() => set('interviewType', t)}>{t}</div>
            ))}
          </div>
        </div>

        {/* Level + Language */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="card">
            <h3 style={{ fontSize: 15, marginBottom: 16 }}>Experience Level</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {LEVELS.map(l => (
                <div key={l} onClick={() => set('level', l)}
                  style={{
                    padding: '10px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                    border: `1px solid ${config.level === l ? 'var(--accent)' : 'var(--border)'}`,
                    background: config.level === l ? 'rgba(124,106,247,0.1)' : 'transparent',
                    fontSize: 14, color: config.level === l ? 'var(--accent)' : 'var(--text)',
                    fontWeight: config.level === l ? 600 : 400, transition: 'all 0.15s',
                  }}>{l}</div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 15, marginBottom: 16 }}>Language</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {LANGUAGES.map(l => (
                <div key={l.code} className={`chip ${config.language === l.code ? 'active' : ''}`}
                  onClick={() => set('language', l.code)} style={{ fontSize: 12 }}>{l.label}</div>
              ))}
            </div>
          </div>
        </div>

        {/* Questions + Time */}
        <div className="card">
          <h3 style={{ fontSize: 15, marginBottom: 16 }}>Session Settings</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div>
              <label className="form-label">Questions: {config.totalQuestions}</label>
              <input type="range" className="form-input" min={3} max={10} value={config.totalQuestions}
                onChange={e => set('totalQuestions', parseInt(e.target.value))}
                style={{ padding: 0, cursor: 'pointer', accentColor: 'var(--accent)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
                <span>3</span><span>10</span>
              </div>
            </div>
            <div>
              <label className="form-label">Time Per Question</label>
              <select className="form-input" value={config.timeLimitPerQuestion}
                onChange={e => set('timeLimitPerQuestion', parseInt(e.target.value))}>
                <option value={60}>1 minute</option>
                <option value={120}>2 minutes</option>
                <option value={180}>3 minutes</option>
                <option value={300}>5 minutes</option>
                <option value={600}>10 minutes</option>
                <option value={0}>No limit</option>
              </select>
            </div>
          </div>
          
          {user?.resume?.filename && (
            <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Tailor to My Resume</div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                  Use <span style={{ fontFamily: 'var(--font-mono)' }}>{user.resume.filename}</span> to personalize questions
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input type="checkbox" checked={config.useResume} onChange={e => set('useResume', e.target.checked)} 
                  style={{ width: 20, height: 20, accentColor: 'var(--accent)', cursor: 'pointer' }} />
              </label>
            </div>
          )}
        </div>

        {/* Summary + Start */}
        <div className="card" style={{ background: 'rgba(124,106,247,0.06)', borderColor: 'rgba(124,106,247,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)', letterSpacing: 1, marginBottom: 6 }}>SESSION SUMMARY</div>
              <div style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.8 }}>
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{config.totalQuestions}</span> {config.interviewType} questions ·{' '}
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{config.level}</span> ·{' '}
                {MODES.find(m => m.value === config.mode)?.label} ·{' '}
                {LANGUAGES.find(l => l.code === config.language)?.label}{' '}
                {config.useResume && <span className="badge badge-accent" style={{ marginLeft: 6 }}>Resume Tailored</span>}
              </div>
            </div>
            <button className="btn btn-primary btn-lg" onClick={handleStart} disabled={loading}
              style={{ flexShrink: 0, minWidth: 160 }}>
              {loading ? <><span className="spinner" />Generating...</> : '▶ Start Interview'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
