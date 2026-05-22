import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { Play, RotateCcw } from 'lucide-react';

const TYPES = ['Software Engineering', 'Product Management', 'Data Science', 'General/Behavioral'];
const LEVELS = ['Junior', 'Mid-level', 'Senior'];
const LANGUAGES = [
  { code:'en', label:'🇬🇧 English' },
  { code:'ta', label:'🇮🇳 Tamil' },
  { code:'hi', label:'🇮🇳 Hindi' },
  { code:'fr', label:'🇫🇷 French' },
  { code:'es', label:'🇪🇸 Spanish' },
  { code:'de', label:'🇩🇪 German' },
];

export default function SetupInterview() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    type: 'Software Engineering',
    level: 'Mid-level',
    mode: params.get('mode') || 'candidate',
    language: 'en',
    totalQuestions: 5,
    timeLimitPerQuestion: 180,
  });
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    setLoading(true);
    try {
      const res = await API.post('/interviews', form);
      navigate(`/interview/${res.data.interview._id}`);
    } catch (err) {
      toast.error('Failed to create interview session');
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth:620 }}>
      <div className="page-header">
        <h1>Configure Interview</h1>
        <p>Set up your practice session</p>
      </div>

      <div className="card card-lg">
        {/* Mode */}
        <div className="form-group">
          <label className="form-label">Interview Mode</label>
          <div className="chip-group">
            <div className={`chip ${form.mode === 'candidate' ? 'selected' : ''}`} onClick={() => setForm({...form, mode:'candidate'})}>
              🎯 Candidate Mode
            </div>
            <div className={`chip ${form.mode === 'interviewer' ? 'selected' : ''}`} onClick={() => setForm({...form, mode:'interviewer'})}>
              <RotateCcw size={14} style={{display:'inline',marginRight:4}} />Role Reversal
            </div>
          </div>
          {form.mode === 'interviewer' && (
            <div style={{ marginTop:10, padding:12, background:'rgba(124,106,247,0.08)', borderRadius:10, fontSize:12, color:'var(--muted2)', border:'1px solid rgba(124,106,247,0.15)' }}>
              💡 In Role Reversal, you play the interviewer. AI will answer questions you ask, helping you develop evaluation skills.
            </div>
          )}
        </div>

        {/* Type */}
        <div className="form-group">
          <label className="form-label">Interview Type</label>
          <div className="chip-group">
            {TYPES.map(t => (
              <div key={t} className={`chip ${form.type === t ? 'selected' : ''}`} onClick={() => setForm({...form, type:t})}>{t}</div>
            ))}
          </div>
        </div>

        {/* Level */}
        <div className="form-group">
          <label className="form-label">Experience Level</label>
          <div className="chip-group">
            {LEVELS.map(l => (
              <div key={l} className={`chip ${form.level === l ? 'selected' : ''}`} onClick={() => setForm({...form, level:l})}>{l}</div>
            ))}
          </div>
        </div>

        {/* Language */}
        <div className="form-group">
          <label className="form-label">Language</label>
          <div className="chip-group">
            {LANGUAGES.map(lang => (
              <div key={lang.code} className={`chip ${form.language === lang.code ? 'selected' : ''}`}
                onClick={() => setForm({...form, language:lang.code})}>{lang.label}</div>
            ))}
          </div>
        </div>

        <div className="grid-2">
          {/* Questions */}
          <div className="form-group">
            <label className="form-label">Number of Questions: <span style={{color:'var(--accent)',fontFamily:'DM Mono'}}>{form.totalQuestions}</span></label>
            <input type="range" min="3" max="10" value={form.totalQuestions}
              onChange={e => setForm({...form, totalQuestions: parseInt(e.target.value)})}
              style={{ width:'100%', accentColor:'var(--accent)' }} />
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--muted)', fontFamily:'DM Mono', marginTop:4 }}>
              <span>3</span><span>10</span>
            </div>
          </div>

          {/* Time */}
          <div className="form-group">
            <label className="form-label">Time Per Question</label>
            <select className="form-input" value={form.timeLimitPerQuestion}
              onChange={e => setForm({...form, timeLimitPerQuestion: parseInt(e.target.value)})}>
              <option value={120}>2 minutes</option>
              <option value={180}>3 minutes</option>
              <option value={300}>5 minutes</option>
              <option value={600}>10 minutes</option>
              <option value={0}>No limit</option>
            </select>
          </div>
        </div>

        {/* Summary */}
        <div style={{ padding:16, background:'var(--surface)', borderRadius:12, border:'1px solid var(--border)', marginBottom:20, fontSize:13, color:'var(--muted)', lineHeight:1.8 }}>
          <strong style={{color:'var(--text)'}}>Session Summary:</strong><br/>
          {form.mode === 'candidate' ? 'Candidate' : 'Interviewer (Role Reversal)'} mode · {form.type} · {form.level} ·{' '}
          {form.totalQuestions} questions · {form.timeLimitPerQuestion ? `${form.timeLimitPerQuestion/60} min/question` : 'No time limit'} ·{' '}
          {LANGUAGES.find(l=>l.code===form.language)?.label}
        </div>

        <button className="btn btn-gradient btn-lg" style={{width:'100%'}} onClick={handleStart} disabled={loading}>
          {loading ? <span className="spinner" style={{width:20,height:20}} /> : <><Play size={18} /> Start Session</>}
        </button>
      </div>
    </div>
  );
}
