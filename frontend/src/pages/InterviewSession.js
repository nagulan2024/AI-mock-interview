import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { BrainCircuit, Mic, MicOff, SkipForward, CheckCircle, ChevronRight, AlertCircle } from 'lucide-react';

const QUESTION_BANK = {
  'Software Engineering': {
    Junior: [
      { text:"Explain the difference between == and === in JavaScript.", difficulty:"Easy" },
      { text:"What is a REST API? How would you design a simple one?", difficulty:"Easy" },
      { text:"Explain recursion with a practical example.", difficulty:"Medium" },
      { text:"What's the difference between a stack and a queue?", difficulty:"Easy" },
      { text:"What are the SOLID principles in software design?", difficulty:"Medium" },
      { text:"Explain Big O notation. What's binary search complexity?", difficulty:"Medium" },
      { text:"How does HTTP work? Describe request/response cycle.", difficulty:"Easy" },
    ],
    'Mid-level': [
      { text:"How would you design a rate limiting system for an API?", difficulty:"Medium" },
      { text:"Walk through debugging a memory leak in Node.js.", difficulty:"Hard" },
      { text:"What is eventual consistency and when is it acceptable?", difficulty:"Hard" },
      { text:"Explain microservices vs monolithic architecture.", difficulty:"Medium" },
      { text:"How would you implement distributed caching?", difficulty:"Hard" },
      { text:"Describe your code review approach — what do you look for?", difficulty:"Medium" },
    ],
    Senior: [
      { text:"Design a system for 10M daily active users. Walk me through architecture decisions.", difficulty:"Hard" },
      { text:"How would you migrate a monolith to microservices without downtime?", difficulty:"Hard" },
      { text:"Explain CAP theorem with real-world examples.", difficulty:"Hard" },
      { text:"Architect a real-time collaborative editing feature (like Google Docs).", difficulty:"Hard" },
    ],
  },
  'Product Management': {
    Junior: [
      { text:"How would you prioritize features with limited engineering resources?", difficulty:"Medium" },
      { text:"Tell me about a product you use daily. What would you improve?", difficulty:"Easy" },
      { text:"How do you define success for a new feature launch?", difficulty:"Medium" },
    ],
    'Mid-level': [
      { text:"Design a recommendation system for an e-commerce platform.", difficulty:"Medium" },
      { text:"A key metric drops 20% overnight. How do you respond?", difficulty:"Hard" },
      { text:"How do you balance user needs vs business goals vs technical constraints?", difficulty:"Medium" },
    ],
    Senior: [
      { text:"Build a go-to-market strategy for entering a new vertical.", difficulty:"Hard" },
      { text:"How do you align stakeholders with conflicting priorities?", difficulty:"Hard" },
    ],
  },
  'Data Science': {
    Junior: [
      { text:"Explain the difference between supervised and unsupervised learning.", difficulty:"Easy" },
      { text:"What is overfitting? How do you prevent it?", difficulty:"Medium" },
      { text:"What's the difference between precision and recall?", difficulty:"Medium" },
    ],
    'Mid-level': [
      { text:"How would you handle a heavily imbalanced dataset?", difficulty:"Medium" },
      { text:"Compare gradient boosting, random forests, and decision trees.", difficulty:"Medium" },
      { text:"Design an A/B test for a new recommendation algorithm.", difficulty:"Hard" },
    ],
    Senior: [
      { text:"Build an end-to-end ML pipeline for production at scale.", difficulty:"Hard" },
      { text:"How do you evaluate fairness and interpretability in your models?", difficulty:"Hard" },
    ],
  },
  'General/Behavioral': {
    Junior: [
      { text:"Tell me about yourself and why you're interested in this role.", difficulty:"Easy" },
      { text:"Describe a challenge you faced and how you overcame it.", difficulty:"Easy" },
      { text:"Where do you see yourself in 3 years?", difficulty:"Easy" },
    ],
    'Mid-level': [
      { text:"Describe a time you disagreed with your manager. How did you handle it?", difficulty:"Medium" },
      { text:"Tell me about a project you led. What was hardest?", difficulty:"Medium" },
      { text:"How do you handle tight deadlines when requirements keep changing?", difficulty:"Medium" },
    ],
    Senior: [
      { text:"How do you build and maintain high-performing teams?", difficulty:"Hard" },
      { text:"Tell me about a time you drove significant organizational change.", difficulty:"Hard" },
    ],
  },
};

function getDiffClass(d) {
  return d === 'Easy' ? 'badge-success' : d === 'Medium' ? 'badge-warn' : 'badge-danger';
}

export default function InterviewSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [sessionStart] = useState(Date.now());
  const timerRef = useRef(null);
  const recognitionRef = useRef(null);
  const baseAnswerRef = useRef('');

  useEffect(() => {
    API.get(`/interviews/${id}`).then(r => {
      const iv = r.data.interview;
      setInterview(iv);
      // Build questions
      const pool = QUESTION_BANK[iv.type]?.[iv.level] || QUESTION_BANK['General/Behavioral']['Mid-level'];
      const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, iv.totalQuestions);
      setQuestions(shuffled);
      setTimeLeft(iv.timeLimitPerQuestion);
    }).catch(() => navigate('/dashboard'));
  }, [id, navigate]);

  const handleTimeout = useCallback(() => {
    if (!submitted) {
      toast('⏰ Time up! Auto-submitting...', { icon: '⏰' });
      handleSubmit(true);
    }
  }, [submitted]);

  // Timer
  useEffect(() => {
    if (!interview || !interview.timeLimitPerQuestion || submitted) return;
    clearInterval(timerRef.current);
    setTimeLeft(interview.timeLimitPerQuestion);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); handleTimeout(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [currentIdx, interview, submitted]);

  const formatTime = (s) => `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`;
  const timerColor = () => {
    if (!interview?.timeLimitPerQuestion) return 'var(--text)';
    const pct = timeLeft / interview.timeLimitPerQuestion;
    return pct < 0.15 ? 'var(--danger)' : pct < 0.33 ? 'var(--warn)' : 'var(--text)';
  };

  const handleSubmit = async (auto = false) => {
    if (submitted) { nextQuestion(); return; }
    clearInterval(timerRef.current);
    if (isRecording) stopVoice();
    setSubmitted(true);
    setFeedbackLoading(true);

    const timeTaken = interview?.timeLimitPerQuestion
      ? interview.timeLimitPerQuestion - timeLeft
      : Math.round((Date.now() - sessionStart) / 1000);

    try {
      const fbRes = await API.post('/feedback/generate', {
        question: questions[currentIdx]?.text,
        answer,
        type: interview.type,
        level: interview.level,
        language: interview.language
      });
      const fb = fbRes.data.feedback;
      setFeedback(fb);

      await API.post(`/interviews/${id}/answer`, {
        questionText: questions[currentIdx]?.text,
        answerText: answer,
        language: interview.language,
        timeTaken,
        score: fb.score,
        feedback: { summary: fb.summary, strengths: fb.strengths, improvements: fb.improvements, idealPoints: fb.idealPoints, grade: fb.grade, sentiment: fb.sentiment }
      });
    } catch {
      toast.error('Failed to get AI feedback');
    } finally {
      setFeedbackLoading(false);
    }
  };

  const nextQuestion = async () => {
    if (currentIdx + 1 >= questions.length) {
      // Complete
      try {
        await API.put(`/interviews/${id}/complete`, { duration: Math.round((Date.now() - sessionStart) / 1000) });
      } catch {}
      navigate(`/results/${id}`);
      return;
    }
    setCurrentIdx(i => i + 1);
    setAnswer('');
    setFeedback(null);
    setSubmitted(false);
    setFeedbackLoading(false);
    baseAnswerRef.current = '';
  };

  const skipQuestion = async () => {
    clearInterval(timerRef.current);
    await API.post(`/interviews/${id}/answer`, {
      questionText: questions[currentIdx]?.text,
      answerText: '',
      score: 0,
      feedback: { summary: 'Question skipped.', grade: 'Skipped' }
    });
    nextQuestion();
  };

  const toggleVoice = () => {
    if (isRecording) { stopVoice(); return; }
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Voice not supported in this browser'); return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SR();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = interview?.language === 'ta' ? 'ta-IN' : interview?.language === 'hi' ? 'hi-IN' : 'en-US';
    baseAnswerRef.current = answer;
    recognitionRef.current.onresult = (e) => {
      let final = baseAnswerRef.current, interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + ' ';
        else interim = e.results[i][0].transcript;
      }
      setAnswer(final + interim);
    };
    recognitionRef.current.onerror = () => { setIsRecording(false); };
    recognitionRef.current.start();
    setIsRecording(true);
    toast.success('🎤 Listening...', { duration: 2000 });
  };

  const stopVoice = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
    baseAnswerRef.current = answer;
  };

  if (!interview || !questions.length) return <div className="loading-screen"><div className="spinner" /></div>;

  const q = questions[currentIdx];
  const progress = ((currentIdx) / questions.length) * 100;
  const scoreColor = feedback ? (feedback.score >= 80 ? 'var(--success)' : feedback.score >= 60 ? 'var(--warn)' : 'var(--danger)') : 'var(--accent)';

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', position:'relative', zIndex:1 }}>
      {/* Header */}
      <header style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'16px 32px', borderBottom:'1px solid var(--border)', background:'var(--surface)', position:'sticky', top:0, zIndex:10 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <BrainCircuit size={20} color="var(--accent)" />
          <span style={{ fontFamily:'Syne', fontWeight:800, fontSize:16 }}>Interview<span style={{color:'var(--accent)'}}>AI</span></span>
        </div>

        {/* Progress */}
        <div style={{ flex:1, maxWidth:300, margin:'0 32px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, fontFamily:'DM Mono', color:'var(--muted)', marginBottom:6 }}>
            <span>Q{currentIdx+1} of {questions.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width:`${progress}%`, background:'linear-gradient(90deg,var(--accent),var(--accent2))' }} />
          </div>
        </div>

        {/* Timer */}
        <div style={{ display:'flex', alignItems:'center', gap:8, background:'var(--card)', border:`1px solid ${timerColor() === 'var(--text)' ? 'var(--border)' : timerColor()}`, borderRadius:100, padding:'8px 16px', fontFamily:'DM Mono', fontSize:15, fontWeight:500, color:timerColor(), minWidth:80, justifyContent:'center', transition:'all 0.3s' }}>
          <span style={{ width:6, height:6, borderRadius:'50%', background:'currentColor', animation: timeLeft < 30 ? 'pulse 0.5s infinite' : 'none' }} />
          {interview.timeLimitPerQuestion === 0 ? '∞' : formatTime(timeLeft)}
        </div>
      </header>

      {/* Body */}
      <div style={{ flex:1, display:'flex', overflow:'hidden' }}>
        {/* Question Panel */}
        <div style={{ flex:1, padding:'40px', overflowY:'auto', maxWidth:680 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:24 }}>
            <span style={{ fontFamily:'DM Mono', fontSize:11, color:'var(--muted)', letterSpacing:1 }}>Q{currentIdx+1}</span>
            <span className={`badge badge-accent`}>{interview.type}</span>
            <span className={`badge ${getDiffClass(q.difficulty)}`}>{q.difficulty}</span>
            {interview.mode === 'interviewer' && <span className="badge badge-warn">Role Reversal</span>}
          </div>

          <h2 style={{ fontFamily:'Syne', fontSize:'clamp(20px,3vw,26px)', fontWeight:700, lineHeight:1.3, marginBottom:32, letterSpacing:'-0.3px' }}>
            {interview.mode === 'interviewer'
              ? 'As the interviewer, ask the AI candidate:'
              : q.text}
          </h2>

          {interview.mode === 'interviewer' && (
            <div style={{ padding:16, background:'rgba(247,167,106,0.08)', border:'1px solid rgba(247,167,106,0.2)', borderRadius:12, marginBottom:24, fontSize:13, color:'var(--muted2)' }}>
              💡 Type a question to ask the AI candidate. Evaluate their response and provide feedback.
            </div>
          )}

          <div style={{ position:'relative', marginBottom:12 }}>
            <textarea
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              placeholder={interview.mode === 'interviewer'
                ? "Ask your question to the candidate..."
                : "Type your answer here... Be specific and use real examples."}
              disabled={submitted && !feedbackLoading}
              style={{ width:'100%', minHeight:200, background:'var(--card)', border:`1px solid ${submitted ? 'var(--border)' : 'var(--border)'}`, borderRadius:16, color:'var(--text)', fontFamily:'DM Sans', fontSize:15, lineHeight:1.7, padding:20, resize:'vertical', outline:'none', transition:'border-color 0.2s' }}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
          <div style={{ textAlign:'right', fontSize:11, fontFamily:'DM Mono', color:'var(--muted)', marginBottom:16 }}>{answer.length} characters</div>

          <div style={{ display:'flex', gap:12, alignItems:'center' }}>
            <button onClick={toggleVoice} title="Voice input"
              style={{ width:48, height:48, borderRadius:'50%', border:`1px solid ${isRecording ? 'var(--danger)' : 'var(--border)'}`, background: isRecording ? 'rgba(247,106,106,0.1)' : 'var(--card)', color: isRecording ? 'var(--danger)' : 'var(--muted)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s', flexShrink:0 }}>
              {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
            <button onClick={skipQuestion} className="btn btn-outline" disabled={submitted}>
              <SkipForward size={16} /> Skip
            </button>
            <button onClick={submitted ? nextQuestion : () => handleSubmit(false)}
              className="btn btn-primary" style={{ flex:1, fontFamily:'Syne', fontWeight:700, fontSize:15 }}
              disabled={feedbackLoading}>
              {feedbackLoading ? <span className="spinner" style={{width:18,height:18}} /> :
               submitted ? <><ChevronRight size={18} /> {currentIdx + 1 >= questions.length ? 'View Results' : 'Next Question'}</> :
               <><CheckCircle size={18} /> Submit Answer</>}
            </button>
          </div>
        </div>

        {/* Feedback Panel */}
        <div style={{ width:360, borderLeft:'1px solid var(--border)', background:'var(--surface)', padding:'32px 24px', overflowY:'auto' }}>
          <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:16, marginBottom:20, display:'flex', alignItems:'center', gap:8 }}>
            <BrainCircuit size={18} color="var(--accent)" /> AI Feedback
          </h3>

          {!submitted && !feedbackLoading && (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'60%', textAlign:'center', color:'var(--muted)', gap:16 }}>
              <div style={{ fontSize:48, opacity:0.2 }}>🤖</div>
              <p style={{ fontSize:13, lineHeight:1.7 }}>Submit your answer and I'll give you detailed feedback, a score, and tips to improve your response.</p>
            </div>
          )}

          {feedbackLoading && (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {Array(4).fill(0).map((_,i) => <div key={i} className="skeleton" style={{height: i===0?80:i===1?44:100, opacity:0.7}} />)}
              <p style={{ fontSize:12, color:'var(--muted)', textAlign:'center', fontFamily:'DM Mono' }}>Claude is analyzing your answer...</p>
            </div>
          )}

          {feedback && !feedbackLoading && (
            <div>
              {/* Score Ring */}
              <div style={{ display:'flex', alignItems:'center', gap:16, padding:16, background:'var(--card)', borderRadius:12, border:'1px solid var(--border)', marginBottom:16 }}>
                <svg width="60" height="60" viewBox="0 0 60 60">
                  <circle cx="30" cy="30" r="22" fill="none" stroke="var(--border)" strokeWidth="4"/>
                  <circle cx="30" cy="30" r="22" fill="none" stroke={scoreColor} strokeWidth="4"
                    strokeDasharray={2*Math.PI*22} strokeDashoffset={2*Math.PI*22*(1-feedback.score/100)}
                    strokeLinecap="round" transform="rotate(-90 30 30)" style={{transition:'stroke-dashoffset 1s ease'}}/>
                  <text x="30" y="35" textAnchor="middle" fill={scoreColor} fontFamily="Syne" fontSize="14" fontWeight="800">{feedback.score}</text>
                </svg>
                <div>
                  <div style={{ fontSize:11, color:'var(--muted)', fontFamily:'DM Mono', letterSpacing:'1px', textTransform:'uppercase' }}>Score</div>
                  <div style={{ fontFamily:'Syne', fontSize:22, fontWeight:800, color:scoreColor }}>{feedback.grade}</div>
                  {feedback.sentiment && <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>Tone: {feedback.sentiment}</div>}
                </div>
              </div>

              {/* Summary */}
              <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:12, padding:16, marginBottom:12 }}>
                <div style={{ fontSize:11, fontFamily:'DM Mono', letterSpacing:'1.5px', color:'var(--muted)', textTransform:'uppercase', marginBottom:8 }}>📝 Assessment</div>
                <p style={{ fontSize:13, lineHeight:1.7 }}>{feedback.summary}</p>
              </div>

              {/* Strengths */}
              {feedback.strengths?.length > 0 && (
                <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:12, padding:16, marginBottom:12 }}>
                  <div style={{ fontSize:11, fontFamily:'DM Mono', letterSpacing:'1.5px', color:'var(--success)', textTransform:'uppercase', marginBottom:8 }}>✅ Strengths</div>
                  <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:6 }}>
                    {feedback.strengths.map((s,i) => (
                      <li key={i} style={{ fontSize:13, lineHeight:1.5, paddingLeft:16, position:'relative', color:'var(--text)' }}>
                        <span style={{ position:'absolute', left:0, color:'var(--success)', fontFamily:'DM Mono' }}>→</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Improvements */}
              {feedback.improvements?.length > 0 && (
                <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:12, padding:16, marginBottom:12 }}>
                  <div style={{ fontSize:11, fontFamily:'DM Mono', letterSpacing:'1.5px', color:'var(--warn)', textTransform:'uppercase', marginBottom:8 }}>💡 Improve By</div>
                  <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:6 }}>
                    {feedback.improvements.map((s,i) => (
                      <li key={i} style={{ fontSize:13, lineHeight:1.5, paddingLeft:16, position:'relative', color:'var(--text)' }}>
                        <span style={{ position:'absolute', left:0, color:'var(--warn)', fontFamily:'DM Mono' }}>→</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Ideal Points */}
              {feedback.idealPoints?.length > 0 && (
                <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:12, padding:16 }}>
                  <div style={{ fontSize:11, fontFamily:'DM Mono', letterSpacing:'1.5px', color:'var(--accent)', textTransform:'uppercase', marginBottom:8 }}>🎯 Key Points</div>
                  <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:6 }}>
                    {feedback.idealPoints.map((s,i) => (
                      <li key={i} style={{ fontSize:13, lineHeight:1.5, paddingLeft:16, position:'relative', color:'var(--text)' }}>
                        <span style={{ position:'absolute', left:0, color:'var(--accent)', fontFamily:'DM Mono' }}>→</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
