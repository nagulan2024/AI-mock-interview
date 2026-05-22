import React from 'react';
import { Link } from 'react-router-dom';
import { BrainCircuit, Mic, Globe, BarChart2, RotateCcw, Star, ArrowRight, CheckCircle } from 'lucide-react';

const features = [
  { icon: BrainCircuit, title: 'AI-Powered Feedback', desc: 'Claude AI evaluates every answer with deep technical insight, scoring you on clarity, depth, and relevance.' },
  { icon: Globe, title: 'Multilingual Support', desc: 'Practice in English, Tamil, Hindi, French, Spanish, or German. Inclusive interview prep for everyone.' },
  { icon: RotateCcw, title: 'Role-Reversal Mode', desc: 'Flip the script — play the interviewer. AI answers your questions, sharpening your evaluation skills.' },
  { icon: Mic, title: 'Voice Input', desc: 'Speak your answers naturally using built-in speech recognition. Just like a real interview.' },
  { icon: BarChart2, title: 'Progress Analytics', desc: 'Track your score trends, performance by category, and identify your strengths and weak spots.' },
  { icon: Star, title: 'Adaptive Questions', desc: 'Questions adapt to your experience level across Software Engineering, Product, Data Science, and more.' },
];

const stats = [
  { val: '500+', label: 'Interview Questions' },
  { val: '4', label: 'Interview Types' },
  { val: '6', label: 'Languages Supported' },
  { val: '3', label: 'Experience Levels' },
];

export default function Landing() {
  return (
    <div style={{ minHeight:'100vh', position:'relative', zIndex:1 }}>
      {/* NAV */}
      <nav style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'20px 48px', borderBottom:'1px solid var(--border)', background:'var(--surface)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <BrainCircuit size={22} color="var(--accent)" />
          <span style={{ fontFamily:'Syne', fontWeight:800, fontSize:18, letterSpacing:'-0.5px' }}>Interview<span style={{color:'var(--accent)'}}>AI</span></span>
        </div>
        <div style={{ display:'flex', gap:12 }}>
          <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
          <Link to="/register" className="btn btn-gradient btn-sm">Get Started</Link>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ textAlign:'center', padding:'100px 20px 80px', maxWidth:800, margin:'0 auto' }}>
        <div className="badge badge-accent" style={{ marginBottom:24, fontSize:12, letterSpacing:'2px', padding:'6px 18px' }}>
          <span className="pulse" style={{ width:6,height:6,borderRadius:'50%',background:'var(--accent)',display:'inline-block' }} />
          MERN Stack · AI-Powered · Real Feedback
        </div>
        <h1 style={{ fontFamily:'Syne', fontSize:'clamp(48px,8vw,88px)', fontWeight:800, lineHeight:0.95, letterSpacing:'-3px', marginBottom:24 }}>
          Master Your<br/>
          <span style={{ background:'linear-gradient(135deg,var(--accent),var(--accent2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
            Interview
          </span>
        </h1>
        <p style={{ fontSize:18, color:'var(--muted)', maxWidth:520, margin:'0 auto 40px', lineHeight:1.7, fontWeight:300 }}>
          An intelligent mock interview platform with AI feedback, multilingual support, and role-reversal mode — built on the MERN stack.
        </p>
        <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
          <Link to="/register" className="btn btn-gradient btn-lg">
            Start Practicing <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn btn-outline btn-lg">
            Sign In
          </Link>
        </div>
      </section>

      {/* STATS */}
      <section style={{ display:'flex', justifyContent:'center', gap:0, padding:'0 48px 80px', flexWrap:'wrap' }}>
        {stats.map((s, i) => (
          <div key={i} style={{ textAlign:'center', padding:'24px 48px', borderRight: i < stats.length-1 ? '1px solid var(--border)':'' }}>
            <div style={{ fontFamily:'Syne', fontSize:40, fontWeight:800, letterSpacing:'-2px', background:'linear-gradient(135deg,var(--accent),var(--accent2))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>{s.val}</div>
            <div style={{ fontSize:12, color:'var(--muted)', fontFamily:'DM Mono', letterSpacing:'1px', textTransform:'uppercase', marginTop:4 }}>{s.label}</div>
          </div>
        ))}
      </section>

      {/* FEATURES */}
      <section style={{ padding:'0 48px 100px', maxWidth:1100, margin:'0 auto' }}>
        <div style={{ textAlign:'center', marginBottom:48 }}>
          <h2 style={{ fontFamily:'Syne', fontSize:36, fontWeight:800, letterSpacing:'-1px', marginBottom:12 }}>Everything You Need</h2>
          <p style={{ color:'var(--muted)', fontSize:16 }}>Designed to simulate real interviews as closely as possible</p>
        </div>
        <div className="grid-3">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <div key={i} className="card" style={{ transition:'border-color 0.2s', cursor:'default' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
              <div style={{ width:40,height:40,borderRadius:10,background:'rgba(124,106,247,0.12)',display:'flex',alignItems:'center',justifyContent:'center',marginBottom:16 }}>
                <Icon size={20} color="var(--accent)" />
              </div>
              <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:17, marginBottom:8 }}>{title}</h3>
              <p style={{ color:'var(--muted)', fontSize:13, lineHeight:1.7 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ textAlign:'center', padding:'80px 48px', background:'var(--surface)', borderTop:'1px solid var(--border)' }}>
        <h2 style={{ fontFamily:'Syne', fontSize:36, fontWeight:800, letterSpacing:'-1px', marginBottom:16 }}>Ready to Level Up?</h2>
        <p style={{ color:'var(--muted)', marginBottom:32, fontSize:16 }}>Join and start practicing with AI feedback today.</p>
        <Link to="/register" className="btn btn-gradient btn-lg">
          Create Free Account <ArrowRight size={18} />
        </Link>
      </section>

      <footer style={{ textAlign:'center', padding:'24px', borderTop:'1px solid var(--border)', color:'var(--muted)', fontSize:12, fontFamily:'DM Mono' }}>
        AI Mock Interview System · MERN Stack · By Nagulan CK (24MCA024)
      </footer>
    </div>
  );
}
