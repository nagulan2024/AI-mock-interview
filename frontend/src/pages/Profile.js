import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { User, Save } from 'lucide-react';

const LANGUAGES = [
  { code:'en', label:'English' }, { code:'ta', label:'Tamil' },
  { code:'hi', label:'Hindi' }, { code:'fr', label:'French' },
  { code:'es', label:'Spanish' }, { code:'de', label:'German' },
];

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '', bio: user?.bio || '',
    preferredLanguage: user?.preferredLanguage || 'en',
    experienceLevel: user?.experienceLevel || 'Mid-level',
    targetRole: user?.targetRole || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setLoading(false); }
  };

  const initial = user?.name?.[0]?.toUpperCase() || '?';

  return (
    <div style={{ maxWidth:600 }}>
      <div className="page-header">
        <h1>Profile</h1>
        <p>Manage your account settings</p>
      </div>

      {/* Avatar */}
      <div style={{ display:'flex', alignItems:'center', gap:20, marginBottom:32, padding:24, background:'var(--card)', borderRadius:16, border:'1px solid var(--border)' }}>
        <div style={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg,var(--accent),var(--accent2))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, fontWeight:800, fontFamily:'Syne', flexShrink:0 }}>{initial}</div>
        <div>
          <div style={{ fontFamily:'Syne', fontWeight:700, fontSize:18 }}>{user?.name}</div>
          <div style={{ color:'var(--muted)', fontSize:13 }}>{user?.email}</div>
          <div style={{ display:'flex', gap:8, marginTop:8 }}>
            <span className="badge badge-accent">{user?.experienceLevel}</span>
            {user?.targetRole && <span className="badge badge-muted">{user.targetRole}</span>}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-3" style={{ marginBottom:32 }}>
        <div className="stat-card" style={{ padding:16 }}>
          <div className="stat-label">Interviews</div>
          <div className="stat-value" style={{fontSize:28, color:'var(--accent)'}}>{user?.totalInterviews || 0}</div>
        </div>
        <div className="stat-card" style={{ padding:16 }}>
          <div className="stat-label">Avg Score</div>
          <div className="stat-value" style={{fontSize:28, color:'var(--accent2)'}}>{user?.averageScore || 0}</div>
        </div>
        <div className="stat-card" style={{ padding:16 }}>
          <div className="stat-label">Language</div>
          <div className="stat-value" style={{fontSize:20, color:'var(--accent3)'}}>{LANGUAGES.find(l=>l.code===user?.preferredLanguage)?.label || 'English'}</div>
        </div>
      </div>

      {/* Edit Form */}
      <div className="card card-lg">
        <h3 style={{ fontFamily:'Syne', fontWeight:700, fontSize:18, marginBottom:24, display:'flex', alignItems:'center', gap:8 }}>
          <User size={18} /> Edit Profile
        </h3>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">Bio</label>
            <textarea className="form-input" rows={3} placeholder="Tell us about yourself..." value={form.bio}
              onChange={e=>setForm({...form,bio:e.target.value})} style={{resize:'vertical'}} />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Experience Level</label>
              <select className="form-input" value={form.experienceLevel} onChange={e=>setForm({...form,experienceLevel:e.target.value})}>
                <option>Junior</option><option>Mid-level</option><option>Senior</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Preferred Language</label>
              <select className="form-input" value={form.preferredLanguage} onChange={e=>setForm({...form,preferredLanguage:e.target.value})}>
                {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Target Role</label>
            <input className="form-input" placeholder="e.g. Full Stack Developer" value={form.targetRole}
              onChange={e=>setForm({...form,targetRole:e.target.value})} />
          </div>
          <button type="submit" className="btn btn-primary" style={{width:'100%'}} disabled={loading}>
            {loading ? <span className="spinner" style={{width:18,height:18}} /> : <><Save size={16} /> Save Changes</>}
          </button>
        </form>
      </div>
    </div>
  );
}
