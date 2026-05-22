import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../utils/api';
import { Trophy, RotateCcw, ArrowRight, Download } from 'lucide-react';

function scoreColor(s) {
  return s >= 80 ? 'var(--success)' : s >= 60 ? 'var(--warn)' : 'var(--danger)';
}

function verdict(s) {
  if (s >= 85) return { text:'🏆 Outstanding', sub:'Exceptional performance!' };
  if (s >= 70) return { text:'✨ Strong', sub:'Great job overall!' };
  if (s >= 55) return { text:'📈 Good Effort', sub:'Room to grow — keep it up!' };
  return { text:'💪 Keep Practicing', sub:"You'll get there with practice!" };
}

export default function Results() {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/interviews/${id}`)
      .then(r => setInterview(r.data.interview))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!interview) return <div>Interview not found</div>;

  const { text: verdictText, sub: verdictSub } = verdict(interview.overallScore);

  const exportSummary = () => {
    let text = `AI Mock Interview Results\n${'='.repeat(40)}\n`;
    text += `Type: ${interview.type} | Level: ${interview.level}\n`;
    text += `Overall Score: ${interview.overallScore}/100\n`;
    text += `Date: ${new Date(interview.completedAt).toLocaleDateString()}\n\n`;
    interview.answers.forEach((a, i) => {
      text += `Q${i+1}: ${a.questionText}\n`;
      text += `Score: ${a.score}/100 | ${a.feedback?.grade}\n`;
      text += `Feedback: ${a.feedback?.summary}\n\n`;
    });
    navigator.clipboard.writeText(text);
  };

  return (
    <div>
      {/* Hero */}
      <div style={{ textAlign:'center', marginBottom:40, padding:'40px 0' }}>
        <div className="badge badge-success" style={{ marginBottom:20, fontSize:12, padding:'6px 18px' }}>✓ Interview Complete</div>
        <h1 style={{ fontFamily:'Syne', fontSize:'clamp(32px,6vw,56px)', fontWeight:800, letterSpacing:'-2px', marginBottom:8 }}>{verdictText}</h1>
        <p style={{ color:'var(--muted)', fontSize:16 }}>{verdictSub}</p>
      </div>

      {/* Overall Score */}
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', marginBottom:40 }}>
        <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:24, padding:'40px 64px', textAlign:'center', position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:-1, left:'50%', transform:'translateX(-50%)', width:'70%', height:2, background:'linear-gradient(90deg,transparent,var(--accent),transparent)' }} />
          <div style={{ fontFamily:'Syne', fontSize:96, fontWeight:800, letterSpacing:'-4px', lineHeight:1, background:`linear-gradient(135deg, ${scoreColor(interview.overallScore)}, var(--accent2))`, WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
            {interview.overallScore}
          </div>
          <div style={{ fontSize:12, color:'var(--muted)', fontFamily:'DM Mono', letterSpacing:'2px', textTransform:'uppercase', marginTop:4 }}>Overall Score · Out of 100</div>
          <div style={{ display:'flex', gap:24, justifyContent:'center', marginTop:20 }}>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontFamily:'Syne', fontSize:22, fontWeight:700 }}>{interview.answers.length}</div>
              <div style={{ fontSize:11, color:'var(--muted)', fontFamily:'DM Mono' }}>QUESTIONS</div>
            </div>
            <div style={{ width:1, background:'var(--border)' }} />
            <div style={{ textAlign:'center' }}>
              <div style={{ fontFamily:'Syne', fontSize:22, fontWeight:700 }}>{interview.type.split(' ')[0]}</div>
              <div style={{ fontSize:11, color:'var(--muted)', fontFamily:'DM Mono' }}>TRACK</div>
            </div>
            <div style={{ width:1, background:'var(--border)' }} />
            <div style={{ textAlign:'center' }}>
              <div style={{ fontFamily:'Syne', fontSize:22, fontWeight:700 }}>{interview.level}</div>
              <div style={{ fontSize:11, color:'var(--muted)', fontFamily:'DM Mono' }}>LEVEL</div>
            </div>
          </div>
        </div>
      </div>

      {/* Per-Question Breakdown */}
      <h2 style={{ fontFamily:'Syne', fontWeight:700, fontSize:20, marginBottom:20 }}>Question Breakdown</h2>
      <div className="grid-2" style={{ marginBottom:32 }}>
        {interview.answers.map((a, i) => (
          <div key={i} className="card" style={{ transition:'border-color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = scoreColor(a.score)}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:12 }}>
              <div style={{ flex:1, paddingRight:16 }}>
                <div style={{ fontSize:11, color:'var(--muted)', fontFamily:'DM Mono', marginBottom:4 }}>Q{i+1}</div>
                <div style={{ fontSize:13, fontWeight:500, lineHeight:1.4 }}>{a.questionText?.substring(0,80)}{a.questionText?.length > 80 ? '...' : ''}</div>
              </div>
              <div style={{ fontFamily:'Syne', fontSize:28, fontWeight:800, color:scoreColor(a.score), flexShrink:0 }}>{a.score}</div>
            </div>
            <div className="progress-bar" style={{ marginBottom:12 }}>
              <div className="progress-fill" style={{ width:`${a.score}%`, background:scoreColor(a.score) }} />
            </div>
            {a.feedback?.grade && <span className={`badge ${a.score >= 80 ? 'badge-success' : a.score >= 60 ? 'badge-warn' : 'badge-danger'}`} style={{ marginBottom:8 }}>{a.feedback.grade}</span>}
            <p style={{ fontSize:12, color:'var(--muted)', lineHeight:1.6, marginTop:8 }}>{a.feedback?.summary}</p>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap', paddingBottom:40 }}>
        <Link to="/setup" className="btn btn-gradient btn-lg">
          <RotateCcw size={18} /> Try Again
        </Link>
        <Link to="/analytics" className="btn btn-outline btn-lg">
          <Trophy size={18} /> View Analytics
        </Link>
        <button className="btn btn-outline btn-lg" onClick={exportSummary}>
          <Download size={18} /> Copy Summary
        </button>
        <Link to="/dashboard" className="btn btn-ghost btn-lg">
          Dashboard <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
