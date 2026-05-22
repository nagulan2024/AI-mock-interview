import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { analyticsAPI, interviewAPI } from '../utils/api';

const StatCard = ({ label, value, sub, accent }) => (
  <div className="card" style={{ textAlign: 'center', padding: 24 }}>
    <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 800, color: accent || 'var(--accent)', letterSpacing: -2, lineHeight: 1 }}>
      {value ?? '—'}
    </div>
    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14, marginTop: 8 }}>{label}</div>
    {sub && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{sub}</div>}
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsAPI.dashboard(),
      interviewAPI.list({ limit: 5, status: 'completed' }),
    ]).then(([s, i]) => {
      setStats(s.data);
      setRecent(i.data.interviews || []);
    }).catch((err) => {
      console.error('Dashboard error:', err);
    }).finally(() => setLoading(false));
  }, []);

  const scoreColor = (s) => s >= 80 ? 'var(--success)' : s >= 60 ? 'var(--warn)' : 'var(--danger)';

  return (
    <div className="page" style={{ padding: '32px 32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 28, letterSpacing: -1, marginBottom: 4 }}>
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
            <span style={{ color: 'var(--accent)' }}>{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>
            {stats?.totalInterviews
              ? `You've completed ${stats.totalInterviews} interview${stats.totalInterviews !== 1 ? 's' : ''}. Keep going!`
              : "Ready to ace your next interview? Let's start practicing."}
          </p>
        </div>
        <Link to="/setup" className="btn btn-primary btn-lg">
          ▶ New Interview
        </Link>
      </div>

      {/* Stats */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 32 }}>
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120 }} />)}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 32 }}>
          <StatCard label="Interviews" value={stats?.totalInterviews ?? 0} sub="Total completed" />
          <StatCard label="Avg Score" value={stats?.averageScore ? `${stats.averageScore}` : '—'} sub="out of 100" accent="var(--accent2)" />
          <StatCard label="Best Score" value={stats?.bestScore ?? '—'} sub="Personal best" accent="var(--success)" />
          <StatCard label="🔥 Streak" value={stats?.streak ?? 0} sub="day streak" accent="var(--warn)" />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
        {/* Chart */}
        <div className="card">
          <h3 style={{ fontSize: 16, marginBottom: 20 }}>Score Trend</h3>
          {stats?.recentTrend?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={stats.recentTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tickFormatter={d => new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                  stroke="var(--muted)" tick={{ fontSize: 11, fontFamily: 'var(--font-mono)' }} />
                <YAxis domain={[0, 100]} stroke="var(--muted)" tick={{ fontSize: 11, fontFamily: 'var(--font-mono)' }} />
                <Tooltip
                  contentStyle={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}
                  labelFormatter={d => new Date(d).toLocaleDateString()}
                />
                <Line type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2.5}
                  dot={{ fill: 'var(--accent)', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: 14 }}>
              Complete interviews to see your score trend
            </div>
          )}
        </div>

        {/* Recent */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16 }}>Recent Sessions</h3>
            <Link to="/history" style={{ fontSize: 12, color: 'var(--accent)' }}>View all</Link>
          </div>
          {recent.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)', fontSize: 14 }}>
              No interviews yet.<br />
              <Link to="/setup" style={{ color: 'var(--accent)' }}>Start one now →</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recent.map(iv => (
                <Link key={iv._id} to={`/results/${iv._id}`}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 12px', background: 'var(--card2)', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)', textDecoration: 'none', transition: 'border-color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)', marginBottom: 2 }}>
                      {iv.interviewType}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                      {iv.level} · {new Date(iv.completedAt || iv.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20, color: scoreColor(iv.overallScore) }}>
                    {iv.overallScore}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* By Type */}
      {stats?.byType?.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3 style={{ fontSize: 16, marginBottom: 16 }}>Performance by Type</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {stats.byType.map(t => (
              <div key={t.type} style={{
                flex: '1 1 180px', padding: '16px', background: 'var(--card2)',
                borderRadius: 'var(--radius)', border: '1px solid var(--border)',
              }}>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 8 }}>{t.type}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, color: scoreColor(t.avgScore) }}>
                    {t.avgScore}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{t.count} session{t.count !== 1 ? 's' : ''}</span>
                </div>
                <div className="progress-bar" style={{ marginTop: 10 }}>
                  <div className="progress-fill" style={{ width: `${t.avgScore}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
