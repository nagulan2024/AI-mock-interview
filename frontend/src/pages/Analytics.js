import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Target } from 'lucide-react';

const COLORS = ['#7c6af7','#f76ab4','#6af7c8','#f7a76a','#f76a6a'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/analytics/dashboard').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const distData = data?.distribution ? Object.entries(data.distribution).map(([range, count]) => ({ range, count })) : [];
  const trendData = data?.scoreTrend?.map((t, i) => ({ ...t, idx: i+1, date: new Date(t.date).toLocaleDateString('en-GB', {day:'numeric',month:'short'}) })) || [];

  return (
    <div>
      <div className="page-header">
        <h1>Analytics</h1>
        <p>Track your progress and identify areas to improve</p>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom:32 }}>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value" style={{color:'var(--accent)'}}>{data?.summary?.totalCompleted || 0}</div>
          <div className="stat-sub">Total interviews</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Score</div>
          <div className="stat-value" style={{color:'var(--accent2)'}}>{data?.summary?.averageScore || 0}</div>
          <div className="stat-sub">Out of 100</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Best Score</div>
          <div className="stat-value" style={{color:'var(--success)'}}>{data?.summary?.bestScore || 0}</div>
          <div className="stat-sub">Personal best</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Answers</div>
          <div className="stat-value" style={{color:'var(--accent3)'}}>{data?.summary?.totalAnswers || 0}</div>
          <div className="stat-sub">Questions answered</div>
        </div>
      </div>

      {!data?.summary?.totalCompleted ? (
        <div className="card" style={{ textAlign:'center', padding:'60px 20px' }}>
          <Target size={48} style={{ margin:'0 auto 16px', opacity:0.3 }} />
          <h3 style={{ fontFamily:'Syne', fontWeight:700, marginBottom:8 }}>No data yet</h3>
          <p style={{ color:'var(--muted)', fontSize:14 }}>Complete your first interview to see analytics</p>
        </div>
      ) : (
        <>
          <div className="grid-2" style={{ marginBottom:24 }}>
            {/* Score Trend */}
            <div className="card">
              <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:16, marginBottom:20, display:'flex', alignItems:'center', gap:8 }}>
                <TrendingUp size={18} color="var(--accent)" /> Score Trend
              </h3>
              {trendData.length === 0 ? <div style={{color:'var(--muted)',fontSize:13,textAlign:'center',padding:'20px 0'}}>Complete more interviews</div> : (
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="date" tick={{ fontSize:11, fill:'var(--muted)' }} />
                    <YAxis domain={[0,100]} tick={{ fontSize:11, fill:'var(--muted)' }} />
                    <Tooltip contentStyle={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text)' }} />
                    <Line type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2} dot={{ fill:'var(--accent)', r:4 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Score Distribution */}
            <div className="card">
              <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:16, marginBottom:20 }}>Score Distribution</h3>
              {distData.every(d => d.count === 0) ? <div style={{color:'var(--muted)',fontSize:13,textAlign:'center',padding:'20px 0'}}>No data yet</div> : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={distData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="range" tick={{ fontSize:11, fill:'var(--muted)' }} />
                    <YAxis tick={{ fontSize:11, fill:'var(--muted)' }} />
                    <Tooltip contentStyle={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text)' }} />
                    <Bar dataKey="count" fill="var(--accent)" radius={[4,4,0,0]}>
                      {distData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Performance by Type */}
          <div className="card" style={{ marginBottom:24 }}>
            <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:16, marginBottom:20 }}>Performance by Interview Type</h3>
            {!data?.performanceByType?.length ? (
              <div style={{color:'var(--muted)',fontSize:13,textAlign:'center',padding:'20px 0'}}>Complete interviews in different categories</div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                {data.performanceByType.map(p => (
                  <div key={p.type}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                      <div>
                        <span style={{ fontSize:14, fontWeight:500 }}>{p.type}</span>
                        <span style={{ fontSize:11, color:'var(--muted)', marginLeft:8, fontFamily:'DM Mono' }}>{p.count} session{p.count!==1?'s':''}</span>
                      </div>
                      <span style={{ fontFamily:'DM Mono', fontSize:14, fontWeight:500, color: p.avgScore>=80?'var(--success)':p.avgScore>=60?'var(--warn)':'var(--danger)' }}>{p.avgScore}/100</span>
                    </div>
                    <div className="progress-bar" style={{ height:8 }}>
                      <div className="progress-fill" style={{ width:`${p.avgScore}%`, background: p.avgScore>=80?'var(--success)':p.avgScore>=60?'var(--warn)':'var(--danger)' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
