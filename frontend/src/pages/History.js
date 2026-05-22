import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { Trash2, Eye, History as HistoryIcon } from 'lucide-react';

function scoreColor(s) {
  return s >= 80 ? 'var(--success)' : s >= 60 ? 'var(--warn)' : 'var(--danger)';
}

export default function History() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('completed');

  useEffect(() => {
    API.get(`/interviews?status=${filter}&limit=20`)
      .then(r => setInterviews(r.data.interviews))
      .finally(() => setLoading(false));
  }, [filter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this interview session?')) return;
    try {
      await API.delete(`/interviews/${id}`);
      setInterviews(prev => prev.filter(iv => iv._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Interview History</h1>
        <p>Review your past practice sessions</p>
      </div>

      <div style={{ display:'flex', gap:8, marginBottom:24 }}>
        {['completed','in-progress','abandoned'].map(s => (
          <button key={s} className={`btn ${filter===s?'btn-primary':'btn-outline'} btn-sm`}
            onClick={() => { setFilter(s); setLoading(true); }}>
            {s.replace('-',' ').replace(/\b\w/g,c=>c.toUpperCase())}
          </button>
        ))}
      </div>

      {loading ? (
        Array(5).fill(0).map((_,i) => <div key={i} className="skeleton" style={{height:80,marginBottom:12,borderRadius:12}} />)
      ) : !interviews.length ? (
        <div className="card" style={{ textAlign:'center', padding:'60px 20px' }}>
          <HistoryIcon size={48} style={{ margin:'0 auto 16px', opacity:0.3 }} />
          <h3 style={{ fontFamily:'Syne', fontWeight:700, marginBottom:8 }}>No sessions found</h3>
          <p style={{ color:'var(--muted)', fontSize:14, marginBottom:20 }}>
            {filter === 'completed' ? "Complete your first interview to see it here." : `No ${filter} sessions.`}
          </p>
          <Link to="/setup" className="btn btn-gradient">Start Interview</Link>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {interviews.map(iv => (
            <div key={iv._id} className="card card-sm" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:16 }}>
              <div style={{ display:'flex', alignItems:'center', gap:16, flex:1 }}>
                <div style={{ fontFamily:'Syne', fontSize:28, fontWeight:800, color:scoreColor(iv.overallScore), minWidth:52, textAlign:'center' }}>
                  {iv.status === 'completed' ? iv.overallScore : '–'}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14, fontWeight:500, marginBottom:2 }}>{iv.type}</div>
                  <div style={{ fontSize:11, color:'var(--muted)', fontFamily:'DM Mono' }}>
                    {iv.level} · {iv.answers?.length || 0} answers ·{' '}
                    {new Date(iv.createdAt).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'})}
                  </div>
                </div>
                <span className={`badge ${iv.status==='completed'?'badge-success':iv.status==='in-progress'?'badge-warn':'badge-muted'}`}>
                  {iv.status}
                </span>
              </div>
              <div style={{ display:'flex', gap:8 }}>
                {iv.status === 'completed' && (
                  <Link to={`/results/${iv._id}`} className="btn btn-outline btn-sm">
                    <Eye size={14} /> View
                  </Link>
                )}
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(iv._id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
