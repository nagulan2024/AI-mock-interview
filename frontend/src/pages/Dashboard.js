import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { Play, Trophy, Target, TrendingUp, Clock, ArrowRight, Zap } from 'lucide-react';

function ScoreColor(score) {
  if (score >= 80) return 'var(--success)';
  if (score >= 60) return 'var(--warn)';
  return 'var(--danger)';
}

export default function Dashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/analytics/dashboard')
      .then(r => setAnalytics(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = analytics?.summary;

  return (
    <div>
      <div className="page-header">
        <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p>Ready for your next interview practice session?</p>
      </div>

      {/* Quick Actions */}
      <div style={{ display:'flex', gap:12, marginBottom:32, flexWrap:'wrap' }}>
        <Link to="/setup" className="btn btn-gradient btn-lg">
          <Play size={18} /> Start Interview
        </Link>
        <Link to="/analytics" className="btn btn-outline">
          <TrendingUp size={16} /> View Progress
        </Link>
        <Link to="/history" className="btn btn-outline">
          <Clock size={16} /> Past Sessions
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid-4" style={{ marginBottom:32 }}>
        {loading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{height:100}} />)
        ) : (
          <>
            <div className="stat-card">
              <div className="stat-label">Total Sessions</div>
              <div className="stat-value" style={{color:'var(--accent)'}}>{stats?.totalCompleted || 0}</div>
              <div className="stat-sub">Completed interviews</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Avg Score</div>
              <div className="stat-value" style={{color: ScoreColor(stats?.averageScore || 0)}}>{stats?.averageScore || 0}</div>
              <div className="stat-sub">Out of 100</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Best Score</div>
              <div className="stat-value" style={{color:'var(--success)'}}>{stats?.bestScore || 0}</div>
              <div className="stat-sub">Personal best</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Answers Given</div>
              <div className="stat-value" style={{color:'var(--accent2)'}}>{stats?.totalAnswers || 0}</div>
              <div className="stat-sub">Questions answered</div>
            </div>
          </>
        )}
      </div>

      <div className="grid-2">
        {/* Recent Interviews */}
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
            <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:16 }}>Recent Sessions</h3>
            <Link to="/history" style={{ fontSize:12, color:'var(--accent)', textDecoration:'none', display:'flex', alignItems:'center', gap:4 }}>
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {loading ? (
            Array(3).fill(0).map((_,i) => <div key={i} className="skeleton" style={{height:60,marginBottom:8}} />)
          ) : analytics?.recentInterviews?.length === 0 ? (
            <div style={{ textAlign:'center', padding:'32px 0', color:'var(--muted)' }}>
              <Zap size={32} style={{ marginBottom:12, opacity:0.3 }} />
              <p style={{fontSize:14}}>No interviews yet. <Link to="/setup" style={{color:'var(--accent)',textDecoration:'none'}}>Start one!</Link></p>
            </div>
          ) : (
            analytics?.recentInterviews?.map(iv => (
              <Link key={iv._id} to={`/results/${iv._id}`} style={{ textDecoration:'none' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px', borderRadius:10, background:'var(--surface)', border:'1px solid var(--border)', marginBottom:8, transition:'border-color 0.2s' }}
                  onMouseEnter={e=>e.currentTarget.style.borderColor='var(--accent)'}
                  onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:500, color:'var(--text)' }}>{iv.type}</div>
                    <div style={{ fontSize:11, color:'var(--muted)', fontFamily:'DM Mono' }}>{iv.level} · {new Date(iv.completedAt).toLocaleDateString()}</div>
                  </div>
                  <div style={{ fontFamily:'Syne', fontWeight:800, fontSize:20, color:ScoreColor(iv.overallScore) }}>{iv.overallScore}</div>
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Performance by Type */}
        <div className="card">
          <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:16, marginBottom:20 }}>Performance by Type</h3>
          {loading ? (
            Array(3).fill(0).map((_,i) => <div key={i} className="skeleton" style={{height:48,marginBottom:12}} />)
          ) : !analytics?.performanceByType?.length ? (
            <div style={{ textAlign:'center', padding:'32px 0', color:'var(--muted)' }}>
              <Target size={32} style={{ marginBottom:12, opacity:0.3 }} />
              <p style={{fontSize:14}}>Complete interviews to see your performance breakdown</p>
            </div>
          ) : (
            analytics?.performanceByType?.map(p => (
              <div key={p.type} style={{ marginBottom:16 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                  <span style={{ fontSize:13, fontWeight:500 }}>{p.type}</span>
                  <span style={{ fontFamily:'DM Mono', fontSize:13, color:ScoreColor(p.avgScore) }}>{p.avgScore}/100</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width:`${p.avgScore}%`, background:ScoreColor(p.avgScore) }} />
                </div>
                <div style={{ fontSize:11, color:'var(--muted)', marginTop:4 }}>{p.count} session{p.count !== 1 ? 's' : ''}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* CTA Card */}
      <div style={{ marginTop:24, padding:32, background:'linear-gradient(135deg, rgba(124,106,247,0.1), rgba(247,106,180,0.1))', border:'1px solid rgba(124,106,247,0.2)', borderRadius:20, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:16 }}>
        <div>
          <h3 style={{ fontFamily:'Syne', fontSize:20, fontWeight:800, marginBottom:4 }}>Try Role-Reversal Mode</h3>
          <p style={{ color:'var(--muted)', fontSize:14 }}>Play the interviewer — ask AI candidates questions and sharpen your evaluation skills.</p>
        </div>
        <Link to="/setup?mode=interviewer" className="btn btn-outline">
          Try Now <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
