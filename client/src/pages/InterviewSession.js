import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { interviewAPI, aiAPI } from '../utils/api';
import { getLanguageByCode } from '../utils/languages';
import Loading from '../components/Loading';

export default function InterviewSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [aiAnswer, setAiAnswer] = useState(''); // role reversal
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [followups, setFollowups] = useState([]);
  const timerRef = useRef(null);
  const recognitionRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    interviewAPI.get(id).then(r => {
      setInterview(r.data.interview);
      const t = r.data.interview.timeLimitPerQuestion;
      if (t > 0) setTimeLeft(t);
    }).catch(() => { toast.error('Interview not found'); navigate('/dashboard'); });
  }, [id, navigate]);

  const startTimer = useCallback(() => {
    if (!interview?.timeLimitPerQuestion) return;
    clearInterval(timerRef.current);
    setTimeLeft(interview.timeLimitPerQuestion);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
  }, [interview]);

  useEffect(() => {
    if (interview && !submitted) startTimer();
    return () => clearInterval(timerRef.current);
  }, [interview, currentIdx, submitted, startTimer]);

  useEffect(() => {
    if (timeLeft === 0 && !submitted && interview) {
      toast('⏰ Time up! Submitting...', { icon: '⏰' });
      handleSubmit();
    }
  }, [timeLeft]);

  const fmtTime = (s) => {
    if (s == null) return '∞';
    const m = Math.floor(s / 60), sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const timerColor = () => {
    if (!timeLeft || !interview?.timeLimitPerQuestion) return 'var(--text)';
    const pct = timeLeft / interview.timeLimitPerQuestion;
    if (pct < 0.15) return 'var(--danger)';
    if (pct < 0.33) return 'var(--warn)';
    return 'var(--success)';
  };

  const currentQ = interview?.questions?.[currentIdx];
  const isRoleReversal = interview?.mode === 'interviewer';
  const isPractice = interview?.mode === 'practice';

  const handleSubmit = async () => {
    if (submitted) return;
    clearInterval(timerRef.current);
    const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000);
    setSubmitted(true);
    setLoadingFeedback(true);
    stopVoice();

    try {
      if (isRoleReversal) {
        // AI answers instead
        const res = await aiAPI.roleReversalAnswer({
          question: currentQ.questionText,
          interviewType: interview.interviewType,
          level: interview.level,
          language: interview.language,
        });
        setAiAnswer(res.data.aiAnswer);
        // Save to DB
        const updated = { ...interview };
        updated.questions[currentIdx].aiAnswer = res.data.aiAnswer;
        updated.questions[currentIdx].userAnswer = answer;
        updated.questions[currentIdx].timeSpent = timeSpent;
        await interviewAPI.update(id, { questions: updated.questions });
        setInterview(updated);
      } else {
        // Evaluate candidate answer
        const res = await aiAPI.evaluateAnswer({
          question: currentQ.questionText,
          answer,
          interviewType: interview.interviewType,
          level: interview.level,
          language: interview.language,
        });
        const fb = res.data.feedback;
        setFeedback(fb);

        // Generate follow-ups
        if (answer.length > 50) {
          aiAPI.generateFollowup({ question: currentQ.questionText, answer, interviewType: interview.interviewType })
            .then(r => setFollowups(r.data.followups || []))
            .catch(() => {});
        }

        // Save to DB
        const updated = { ...interview };
        updated.questions[currentIdx].userAnswer = answer;
        updated.questions[currentIdx].timeSpent = timeSpent;
        updated.questions[currentIdx].feedback = {
          score: fb.score, grade: fb.grade, summary: fb.summary,
          strengths: fb.strengths, improvements: fb.improvements,
          idealPoints: fb.idealPoints, sampleAnswer: fb.sampleAnswer, grammarScore: fb.grammarScore,
          sentimentLabel: fb.sentimentLabel,
        };
        await interviewAPI.update(id, { questions: updated.questions });
        setInterview(updated);
      }
    } catch (err) {
      toast.error('Could not get AI feedback. Check your API key.');
    } finally {
      setLoadingFeedback(false);
    }
  };

  const handleNext = async () => {
    const isLast = currentIdx >= interview.questions.length - 1;
    if (isLast) {
      // Complete interview
      await interviewAPI.update(id, { status: 'completed', completedAt: new Date() });
      navigate(`/results/${id}`);
    } else {
      setCurrentIdx(i => i + 1);
      setAnswer('');
      setFeedback(null);
      setAiAnswer('');
      setSubmitted(false);
      setFollowups([]);
      startTimeRef.current = Date.now();
    }
  };

  const handleSkip = async () => {
    const updated = { ...interview };
    updated.questions[currentIdx].skipped = true;
    await interviewAPI.update(id, { questions: updated.questions });
    setInterview(updated);
    handleNext();
  };

  // Voice
  const toggleVoice = () => {
    if (isRecording) { stopVoice(); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast.error('Voice not supported in this browser'); return; }
    const rec = new SR();
    rec.continuous = true; rec.interimResults = true;
    const langCfg = getLanguageByCode(interview?.language);
    rec.lang = langCfg.voiceTag || 'en-US';
    const base = answer;
    rec.onresult = (e) => {
      let final = base, interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + ' ';
        else interim = e.results[i][0].transcript;
      }
      setAnswer(final + interim);
    };
    rec.onerror = () => { setIsRecording(false); };
    rec.start();
    recognitionRef.current = rec;
    setIsRecording(true);
    toast.success('🎤 Listening...', { duration: 2000 });
  };

  const stopVoice = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  if (!interview) return <Loading message="Loading interview..." />;

  const progress = ((currentIdx) / interview.questions.length) * 100;
  const scoreColor = (s) => s >= 80 ? 'var(--success)' : s >= 60 ? 'var(--warn)' : 'var(--danger)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', gap: 16, padding: '16px 24px',
        background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, flexShrink: 0 }}>
          Interview<span style={{ color: 'var(--accent)' }}>AI</span>
        </div>
        <div style={{ flex: 1, maxWidth: 400 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', marginBottom: 5 }}>
            <span>Q{currentIdx + 1} of {interview.questions.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className={`badge ${currentQ?.difficulty === 'Easy' ? 'badge-success' : currentQ?.difficulty === 'Hard' ? 'badge-danger' : 'badge-warn'}`}>
            {currentQ?.difficulty}
          </span>
          <span className="badge badge-accent">{interview.interviewType}</span>
        </div>
        {/* Timer */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'var(--card)', border: `1px solid ${timerColor()}`,
          borderRadius: 100, padding: '6px 14px',
          fontFamily: 'var(--font-mono)', fontSize: 15, fontWeight: 500,
          color: timerColor(), minWidth: 72, justifyContent: 'center',
          transition: 'color 0.3s, border-color 0.3s',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: timerColor(), animation: 'pulse 1.5s infinite' }} />
          {fmtTime(timeLeft)}
        </div>
      </header>

      {/* Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Question + Answer */}
        <div style={{ flex: 1, padding: '32px', overflowY: 'auto', maxWidth: 720 }}>
          <div style={{ marginBottom: 12, fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1 }}>
            QUESTION {currentIdx + 1}
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.5, lineHeight: 1.3, marginBottom: 32 }}>
            {currentQ?.questionText}
          </h2>

          {isRoleReversal ? (
            <div>
              <p style={{ color: 'var(--muted)', marginBottom: 16, fontSize: 14 }}>
                You're the interviewer. Observe how the AI answers this question.
              </p>
              {!submitted && (
                <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={loadingFeedback}>
                  {loadingFeedback ? <><span className="spinner" />AI is answering...</> : '🤖 Get AI Answer'}
                </button>
              )}
            </div>
          ) : (
            <>
              <div style={{ position: 'relative', marginBottom: 8 }}>
                <textarea className="form-input"
                  style={{ minHeight: 200, lineHeight: 1.7, fontSize: 15, resize: 'vertical' }}
                  placeholder={isPractice ? "Type your answer... (no feedback mode)" : "Type your answer here. Use the STAR method for behavioral questions."}
                  value={answer}
                  onChange={e => setAnswer(e.target.value)}
                  disabled={submitted}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                  {answer.length} chars
                </span>
              </div>
              {!submitted && (
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={toggleVoice}
                    style={{
                      width: 44, height: 44, borderRadius: '50%', border: `1px solid ${isRecording ? 'var(--danger)' : 'var(--border)'}`,
                      background: isRecording ? 'rgba(247,106,106,0.1)' : 'var(--card)',
                      color: isRecording ? 'var(--danger)' : 'var(--muted)', cursor: 'pointer', fontSize: 18,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      animation: isRecording ? 'pulse 1s infinite' : 'none',
                    }} title="Toggle voice input">{isRecording ? '🔴' : '🎤'}</button>
                  <button className="btn btn-ghost" onClick={handleSkip}>Skip →</button>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSubmit} disabled={loadingFeedback}>
                    {loadingFeedback ? <><span className="spinner" />Analyzing...</> : 'Submit Answer ✓'}
                  </button>
                </div>
              )}
              {submitted && !loadingFeedback && (
                <button className="btn btn-primary btn-lg" onClick={handleNext} style={{ marginTop: 8 }}>
                  {currentIdx >= interview.questions.length - 1 ? '🏁 View Results' : 'Next Question →'}
                </button>
              )}
            </>
          )}
        </div>

        {/* Feedback Panel */}
        <div style={{
          width: 360, borderLeft: '1px solid var(--border)', background: 'var(--surface)',
          padding: '24px', overflowY: 'auto',
        }}>
          <h3 style={{ fontSize: 15, fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 16 }}>
            💬 AI Feedback
          </h3>

          {/* Role reversal - show AI answer */}
          {isRoleReversal && aiAnswer && (
            <div style={{ animation: 'fadeIn 0.4s ease' }}>
              <div style={{ marginBottom: 16, padding: 16, background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1, marginBottom: 10 }}>AI ANSWER</div>
                <p style={{ fontSize: 13, lineHeight: 1.8, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>
                  {aiAnswer.split('---TIPS---')[0]}
                </p>
              </div>
              {aiAnswer.includes('---TIPS---') && (
                <div style={{ padding: 16, background: 'rgba(124,106,247,0.08)', borderRadius: 'var(--radius)', border: '1px solid rgba(124,106,247,0.2)' }}>
                  <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent)', letterSpacing: 1, marginBottom: 8 }}>💡 WHAT MADE IT STRONG</div>
                  <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text)' }}>
                    {aiAnswer.split('---TIPS---')[1]}
                  </p>
                </div>
              )}
              <button className="btn btn-primary btn-full" style={{ marginTop: 16 }} onClick={handleNext}>
                {currentIdx >= interview.questions.length - 1 ? '🏁 View Results' : 'Next Question →'}
              </button>
            </div>
          )}

          {/* Loading */}
          {loadingFeedback && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[80, 40, 100, 60, 90].map((w, i) => (
                <div key={i} className="skeleton" style={{ height: i === 0 ? 90 : 36, width: `${w}%` }} />
              ))}
            </div>
          )}

          {/* Feedback */}
          {feedback && !loadingFeedback && (
            <div style={{ animation: 'fadeIn 0.4s ease' }}>
              {/* Score ring */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 14, padding: 16,
                background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
                marginBottom: 14,
              }}>
                <svg width="56" height="56" viewBox="0 0 56 56">
                  <circle cx="28" cy="28" r="20" fill="none" stroke="var(--border)" strokeWidth="4"/>
                  <circle cx="28" cy="28" r="20" fill="none" stroke={scoreColor(feedback.score)} strokeWidth="4"
                    strokeDasharray={`${2*Math.PI*20}`} strokeDashoffset={`${2*Math.PI*20*(1-feedback.score/100)}`}
                    strokeLinecap="round" transform="rotate(-90 28 28)" style={{ transition: 'stroke-dashoffset 1s ease' }}/>
                  <text x="28" y="33" textAnchor="middle" fill={scoreColor(feedback.score)}
                    fontFamily="Syne" fontSize="12" fontWeight="800">{feedback.score}</text>
                </svg>
                <div>
                  <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1 }}>SCORE</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: scoreColor(feedback.score) }}>{feedback.grade}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{feedback.sentimentLabel || 'Neutral'}</div>
                </div>
              </div>

              {[
                { label: '📝 Assessment', content: feedback.summary },
                { label: '✅ Strengths', items: feedback.strengths },
                { label: '💡 Improve', items: feedback.improvements },
                { label: '🎯 Key Points', items: feedback.idealPoints },
                { label: '🌟 Sample Answer', content: feedback.sampleAnswer },
              ].map((s, i) => s.content || s.items?.length ? (
                <div key={i} style={{ padding: 14, background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', marginBottom: 10 }}>
                  <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--muted)', letterSpacing: 1, marginBottom: 8 }}>{s.label}</div>
                  {s.content && <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>{s.content}</p>}
                  {s.items && <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {s.items.map((item, j) => (
                      <li key={j} style={{ fontSize: 13, paddingLeft: 16, position: 'relative', color: 'var(--text)', lineHeight: 1.5 }}>
                        <span style={{ position: 'absolute', left: 0, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>→</span>
                        {item}
                      </li>
                    ))}
                  </ul>}
                </div>
              ) : null)}

              {/* Follow-ups */}
              {followups.length > 0 && (
                <div style={{ padding: 14, background: 'rgba(106,247,200,0.06)', borderRadius: 'var(--radius)', border: '1px solid rgba(106,247,200,0.15)', marginBottom: 10 }}>
                  <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent3)', letterSpacing: 1, marginBottom: 8 }}>🔄 FOLLOW-UP QUESTIONS</div>
                  {followups.map((f, i) => (
                    <p key={i} style={{ fontSize: 13, color: 'var(--text)', marginBottom: 6, lineHeight: 1.5 }}>• {f}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Placeholder */}
          {!submitted && !loadingFeedback && !feedback && !aiAnswer && (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 12, opacity: 0.3 }}>🤖</div>
              <p style={{ fontSize: 13, lineHeight: 1.7 }}>
                {isRoleReversal
                  ? 'Click "Get AI Answer" to see how the AI would respond.'
                  : 'Submit your answer to receive detailed AI feedback.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
