import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { interviewAPI } from '../utils/api';

export default function History() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const types = ['all', 'Software Engineering', 'Product Management', 'Data Science', 'General/Behavioral', 'HR'];
  const scoreColor = (s) => s >= 80 ? 'var(--success)' : s >= 60 ? 'var(--warn)' : 'var(--danger)';

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (filter !== 'all') params.type = filter;
      const res = await interviewAPI.list(params);
      setInterviews(res.data.interviews);
      setTotal(res.data.total);
    } catch (err) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, [filter, page]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this interview?')) return;
    try {
      await interviewAPI.delete(id);
      setInterviews(prev => prev.filter(iv => iv._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="page" style={{ padding: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, letterSpacing: -1, marginBottom: 4 }}>Interview History</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>{total} session{total !== 1 ? 's' : ''} total</p>
        </div>
        <Link to="/setup" className="btn btn-primary">▶ New Session</Link>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        {types.map(t => (
          <div key={t} className={`chip ${filter === t ? 'active' : ''}`} onClick={() => { setFilter(t); setPage(1); }}>
            {t === 'all' ? 'All Types' : t}
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 80 }} />)}
        </div>
      ) : interviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--muted)' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
          <p>No interviews found. <Link to="/setup">Start one now →</Link></p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {interviews.map(iv => (
            <div key={iv._id} className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, fontSize: 15 }}>{iv.interviewType}</span>
                  <span className={`badge ${iv.status === 'completed' ? 'badge-success' : 'badge-warn'}`}>{iv.status}</span>
                  <span className="badge badge-accent">{iv.level}</span>
                  {iv.mode !== 'candidate' && <span className="badge badge-accent">{iv.mode}</span>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                  {new Date(iv.completedAt || iv.createdAt).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  {' · '}{iv.questions?.length || 0} questions
                  {iv.language && iv.language !== 'en' && ` · ${iv.language.toUpperCase()}`}
                </div>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: scoreColor(iv.overallScore), minWidth: 50, textAlign: 'center' }}>
                {iv.status === 'completed' ? iv.overallScore : '—'}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {iv.status === 'completed' && (
                  <Link to={`/results/${iv._id}`} className="btn btn-secondary btn-sm">Results</Link>
                )}
                {iv.status === 'in-progress' && (
                  <Link to={`/interview/${iv._id}`} className="btn btn-primary btn-sm">Resume →</Link>
                )}
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(iv._id)}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 10 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
          <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span style={{ padding: '8px 16px', color: 'var(--muted)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>
            Page {page} of {Math.ceil(total / 10)}
          </span>
          <button className="btn btn-ghost btn-sm" disabled={page >= Math.ceil(total / 10)} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}
