import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';

const LANGUAGES = [
  { code: 'en', label: '🇬🇧 English' }, { code: 'ta', label: '🇮🇳 Tamil' },
  { code: 'hi', label: '🇮🇳 Hindi' }, { code: 'fr', label: '🇫🇷 French' },
  { code: 'es', label: '🇪🇸 Spanish' }, { code: 'de', label: '🇩🇪 German' },
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({
    name: user?.name || '',
    bio: user?.profile?.bio || '',
    targetRole: user?.profile?.targetRole || '',
    experience: user?.profile?.experience || 'Mid-level',
    skills: user?.profile?.skills?.join(', ') || '',
    preferredLanguage: user?.profile?.preferredLanguage || 'en',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.updateProfile({
        ...profile,
        skills: profile.skills.split(',').map(s => s.trim()).filter(Boolean),
      });
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain'
    ];
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|doc|docx|txt)$/i)) {
      return toast.error('Please upload a PDF, DOC, DOCX, or TXT file');
    }
    
    setUploadingResume(true);
    const formData = new FormData();
    formData.append('resume', file);
    
    try {
      const res = await authAPI.uploadResume(formData);
      updateUser({ ...user, resume: res.data.resume });
      toast.success('Resume uploaded successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to upload resume');
    } finally {
      setUploadingResume(false);
      e.target.value = ''; // Reset input
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirm) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed!');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const tabs = ['profile', 'security', 'stats'];

  return (
    <div className="page" style={{ maxWidth: 680, padding: '32px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, letterSpacing: -1, marginBottom: 4 }}>Profile</h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>Manage your account and preferences</p>
      </div>

      {/* Avatar + name */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24, padding: 24 }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: '#fff',
        }}>
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>{user?.name}</div>
          <div style={{ color: 'var(--muted)', fontSize: 14 }}>{user?.email}</div>
          <div style={{ marginTop: 4, display: 'flex', gap: 8 }}>
            {user?.profile?.experience && <span className="badge badge-accent">{user.profile.experience}</span>}
            {user?.profile?.preferredLanguage && <span className="badge badge-success">{user.profile.preferredLanguage.toUpperCase()}</span>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{
              padding: '10px 20px', background: 'none', border: 'none', cursor: 'pointer',
              color: tab === t ? 'var(--accent)' : 'var(--muted)',
              borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
              fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14,
              transition: 'all 0.15s', textTransform: 'capitalize',
            }}>{t}</button>
        ))}
      </div>

      {tab === 'profile' && (
        <form onSubmit={handleProfileSave} className="card" style={{ padding: 28 }}>
          <h3 style={{ fontSize: 16, marginBottom: 20 }}>Personal Info</h3>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Bio</label>
            <textarea className="form-input" rows={3} value={profile.bio} placeholder="Tell us about yourself..."
              onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Target Role</label>
              <input className="form-input" value={profile.targetRole} placeholder="e.g. Senior SWE at Google"
                onChange={e => setProfile(p => ({ ...p, targetRole: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Experience Level</label>
              <select className="form-input" value={profile.experience} onChange={e => setProfile(p => ({ ...p, experience: e.target.value }))}>
                <option>Junior</option><option>Mid-level</option><option>Senior</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Skills (comma-separated)</label>
            <input className="form-input" value={profile.skills} placeholder="React, Node.js, Python, SQL..."
              onChange={e => setProfile(p => ({ ...p, skills: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Preferred Language</label>
            <select className="form-input" value={profile.preferredLanguage} onChange={e => setProfile(p => ({ ...p, preferredLanguage: e.target.value }))}>
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </div>
          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? <><span className="spinner" />Saving...</> : 'Save Changes'}
          </button>
        </form>
      )}

      {tab === 'profile' && (
        <div className="card" style={{ padding: 28, marginTop: 24 }}>
          <h3 style={{ fontSize: 16, marginBottom: 20 }}>Resume Parsing for AI</h3>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>Upload your resume to allow the AI to generate personalized interview questions based on your experience.</p>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'var(--card2)', padding: 16, borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <div style={{ flex: 1 }}>
              {user?.resume?.filename ? (
                <>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{user.resume.filename}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Uploaded on {new Date(user.resume.uploadedAt).toLocaleDateString()}</div>
                </>
              ) : (
                <div style={{ fontSize: 14, color: 'var(--muted)' }}>No resume uploaded yet.</div>
              )}
            </div>
            
            <div style={{ position: 'relative' }}>
              <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={handleResumeUpload} disabled={uploadingResume}
                style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', zIndex: 10 }} />
              <button className="btn btn-primary btn-sm" style={{ pointerEvents: 'none' }}>
                {uploadingResume ? <><span className="spinner" />Uploading</> : (user?.resume?.filename ? 'Replace Resume' : 'Upload Resume')}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'security' && (
        <form onSubmit={handlePasswordChange} className="card" style={{ padding: 28 }}>
          <h3 style={{ fontSize: 16, marginBottom: 20 }}>Change Password</h3>
          {[
            { label: 'Current Password', key: 'currentPassword' },
            { label: 'New Password', key: 'newPassword' },
            { label: 'Confirm New Password', key: 'confirm' },
          ].map(f => (
            <div className="form-group" key={f.key}>
              <label className="form-label">{f.label}</label>
              <input className="form-input" type="password" placeholder="••••••••"
                value={passwords[f.key]} onChange={e => setPasswords(p => ({ ...p, [f.key]: e.target.value }))} required />
            </div>
          ))}
          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? <><span className="spinner" />Updating...</> : 'Update Password'}
          </button>
        </form>
      )}

      {tab === 'stats' && (
        <div className="card" style={{ padding: 28 }}>
          <h3 style={{ fontSize: 16, marginBottom: 20 }}>Your Stats</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {[
              { label: 'Total Interviews', value: user?.stats?.totalInterviews ?? 0 },
              { label: 'Avg Score', value: user?.stats?.averageScore ? `${Math.round(user.stats.averageScore)}` : '—' },
              { label: 'Questions Answered', value: user?.stats?.totalQuestions ?? 0 },
              { label: '🔥 Streak', value: `${user?.stats?.streak ?? 0} days` },
            ].map(s => (
              <div key={s.label} style={{ padding: 20, background: 'var(--card2)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, color: 'var(--accent)' }}>{s.value}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
          {user?.stats?.lastInterviewDate && (
            <p style={{ marginTop: 16, fontSize: 13, color: 'var(--muted)', textAlign: 'center' }}>
              Last session: {new Date(user.stats.lastInterviewDate).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
