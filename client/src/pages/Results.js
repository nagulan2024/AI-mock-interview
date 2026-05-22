import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import { interviewAPI, aiAPI } from '../utils/api';
import Loading from '../components/Loading';

export default function Results() {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [guidance, setGuidance] = useState(null);
  const [loadingGuidance, setLoadingGuidance] = useState(false);

  useEffect(() => {
    interviewAPI.get(id).then(r => {
      const iv = r.data.interview;
      setInterview(iv);
      // Fetch career guidance
      const scores = iv.questions.map(q => q.feedback?.score || 0).filter(Boolean);
      if (scores.length > 0) {
        setLoadingGuidance(true);
        const weakAreas = iv.questions.filter(q => q.feedback?.score < 60).map(q => q.questionText.substring(0, 40));
        aiAPI.careerGuidance({ scores, interviewType: iv.interviewType, level: iv.level, weakAreas })
          .then(r => setGuidance(r.data.guidance))
          .catch(() => {})
          .finally(() => setLoadingGuidance(false));
      }
    }).catch(() => toast.error('Could not load results'));
  }, [id]);

  if (!interview) return <Loading message="Loading results..." />;

  const scored = interview.questions.filter(q => q.feedback?.score != null);
  const avg = scored.length ? Math.round(scored.reduce((a, b) => a + b.feedback.score, 0) / scored.length) : 0;
  const verdict = avg >= 85 ? '🏆 Outstanding' : avg >= 70 ? '✨ Strong Performance' : avg >= 55 ? '📈 Room to Grow' : '💪 Keep Practicing';
  const verdictColor = avg >= 80 ? 'var(--success)' : avg >= 60 ? 'var(--warn)' : 'var(--danger)';
  const scoreColor = (s) => s >= 80 ? 'var(--success)' : s >= 60 ? 'var(--warn)' : 'var(--danger)';

  const readinessColors = { 'Highly Ready': 'var(--success)', 'Ready': 'var(--accent)', 'Almost Ready': 'var(--warn)', 'Not Ready': 'var(--danger)' };

  const copyResults = () => {
    let text = `InterviewAI Results — ${interview.interviewType} (${interview.level})\n`;
    text += `Overall Score: ${avg}/100 — ${verdict}\n\n`;
    interview.questions.forEach((q, i) => {
      text += `Q${i+1}: ${q.questionText}\nScore: ${q.feedback?.score ?? 'N/A'}\n${q.feedback?.summary || ''}\n\n`;
    });
    navigator.clipboard.writeText(text);
    toast.success('Results copied!');
  };

  return (
    <div className="page" style={{ padding: '40px 32px' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div className="badge badge-accent" style={{ marginBottom: 16, display: 'inline-flex' }}>✓ Interview Complete</div>
        <h1 style={{ fontSize: 48, letterSpacing: -2, fontWeight: 800, marginBottom: 12 }}>
          {avg >= 70 ? 'Great work!' : avg >= 50 ? 'Good effort!' : 'Keep practicing!'}
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 16 }}>
          {interview.interviewType} · {interview.level} · {interview.questions.length} questions
        </p>
      </div>

      {/* Overall Score */}
      <div className="card" style={{
        maxWidth: 480, margin: '0 auto 40px',
        textAlign: 'center', padding: 40, position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -1, left: '50%', transform: 'translateX(-50%)', width: '60%', height: 2, background: `linear-gradient(90deg, transparent, ${verdictColor}, transparent)` }} />
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 88, fontWeight: 800, letterSpacing: -4, lineHeight: 1, color: verdictColor, marginBottom: 8 }}>
          {avg}
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>
          Overall Score / 100
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>{verdict}</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, marginBottom: 24 }}>
        {/* Per-Question Breakdown */}
        <div>
          <h2 style={{ fontSize: 20, marginBottom: 16 }}>Question Breakdown</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {interview.questions.map((q, i) => (
              <div key={i} className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{ flex: 1, paddingRight: 16 }}>
                    <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', marginBottom: 4 }}>
                      Q{i+1} · {q.difficulty || 'Medium'} {q.skipped && '· Skipped'}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.4 }}>{q.questionText}</div>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24, color: scoreColor(q.feedback?.score || 0), flexShrink: 0 }}>
                    {q.skipped ? '—' : (q.feedback?.score ?? '—')}
                  </div>
                </div>
                <div className="progress-bar" style={{ marginBottom: 10 }}>
                  <div className="progress-fill" style={{ width: `${q.feedback?.score || 0}%`, background: scoreColor(q.feedback?.score || 0) }} />
                </div>
                {q.feedback?.summary && (
                  <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 8 }}>{q.feedback.summary}</p>
                )}
                {q.feedback?.sampleAnswer && (
                  <div style={{ marginTop: 8, padding: 12, background: 'rgba(124,106,247,0.06)', borderRadius: 'var(--radius)', border: '1px solid rgba(124,106,247,0.15)' }}>
                    <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent)', letterSpacing: 1, marginBottom: 8 }}>🌟 SAMPLE ANSWER</div>
                    <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>{q.feedback.sampleAnswer}</p>
                  </div>
                )}
                {q.feedback?.strengths?.length > 0 && (
                  <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {q.feedback.strengths.slice(0, 2).map((s, j) => (
                      <span key={j} className="badge badge-success">✓ {s.substring(0, 40)}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Career Guidance */}
        <div>
          <h2 style={{ fontSize: 20, marginBottom: 16 }}>Career Guidance</h2>
          {loadingGuidance && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[100,80,60,90].map((w, i) => <div key={i} className="skeleton" style={{ height: 40, width: `${w}%` }} />)}
            </div>
          )}
          {guidance && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="card" style={{ padding: 20, borderColor: readinessColors[guidance.readinessLevel] || 'var(--border)', background: 'rgba(0,0,0,0.2)' }}>
                <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', marginBottom: 8 }}>READINESS LEVEL</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: readinessColors[guidance.readinessLevel] || 'var(--accent)', marginBottom: 8 }}>
                  {guidance.readinessLevel}
                </div>
                <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text2)' }}>{guidance.overallAssessment}</p>
              </div>

              <div className="card" style={{ padding: 16 }}>
                <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', marginBottom: 10 }}>🎯 TOP PRIORITIES</div>
                {guidance.topPriorities?.map((p, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8, fontSize: 13, lineHeight: 1.5 }}>
                    <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>{i + 1}.</span>
                    <span style={{ color: 'var(--text)' }}>{p}</span>
                  </div>
                ))}
              </div>

              <div className="card" style={{ padding: 16 }}>
                <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', marginBottom: 10 }}>⏱ ESTIMATED PREP TIME</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--accent)' }}>
                  {guidance.estimatedPrepTime}
                </div>
              </div>

              {guidance.resources?.length > 0 && (
                <div className="card" style={{ padding: 16 }}>
                  <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', marginBottom: 10 }}>📚 RECOMMENDED</div>
                  {guidance.resources.map((r, i) => (
                    <p key={i} style={{ fontSize: 13, color: 'var(--text)', marginBottom: 5 }}>• {r}</p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', paddingBottom: 40 }}>
        <Link to="/setup" className="btn btn-primary btn-lg">🔄 Practice Again</Link>
        <Link to="/history" className="btn btn-secondary btn-lg">📋 View History</Link>
        <button className="btn btn-ghost btn-lg" onClick={copyResults}>📤 Export Summary</button>
      </div>
    </div>
  );
}
