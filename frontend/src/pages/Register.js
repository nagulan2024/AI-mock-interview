import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BrainCircuit, UserPlus } from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', password:'', experienceLevel:'Mid-level', targetRole:'', preferredLanguage:'en' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:20, position:'relative', zIndex:1 }}>
      <div style={{ width:'100%', maxWidth:480 }}>
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:10, marginBottom:16 }}>
            <BrainCircuit size={28} color="var(--accent)" />
            <span style={{ fontFamily:'Syne', fontWeight:800, fontSize:22 }}>Interview<span style={{color:'var(--accent)'}}>AI</span></span>
          </div>
          <h1 style={{ fontFamily:'Syne', fontSize:28, fontWeight:800, letterSpacing:'-0.5px', marginBottom:8 }}>Create your account</h1>
          <p style={{ color:'var(--muted)', fontSize:14 }}>Start your AI-powered interview preparation</p>
        </div>

        <div className="card card-lg">
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" placeholder="John Doe" value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" placeholder="you@example.com" value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="Min. 6 characters" value={form.password}
                onChange={e => setForm({...form, password: e.target.value})} required />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Experience Level</label>
                <select className="form-input" value={form.experienceLevel}
                  onChange={e => setForm({...form, experienceLevel: e.target.value})}>
                  <option>Junior</option>
                  <option>Mid-level</option>
                  <option>Senior</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Language</label>
                <select className="form-input" value={form.preferredLanguage}
                  onChange={e => setForm({...form, preferredLanguage: e.target.value})}>
                  <option value="en">English</option>
                  <option value="ta">Tamil</option>
                  <option value="hi">Hindi</option>
                  <option value="fr">French</option>
                  <option value="es">Spanish</option>
                  <option value="de">German</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Target Role (optional)</label>
              <input className="form-input" placeholder="e.g. Full Stack Developer, Data Scientist" value={form.targetRole}
                onChange={e => setForm({...form, targetRole: e.target.value})} />
            </div>
            <button type="submit" className="btn btn-gradient btn-lg" style={{ width:'100%', marginTop:4 }} disabled={loading}>
              {loading ? <span className="spinner" style={{width:20,height:20}} /> : <><UserPlus size={18} /> Create Account</>}
            </button>
          </form>
        </div>

        <p style={{ textAlign:'center', marginTop:20, color:'var(--muted)', fontSize:14 }}>
          Already have an account? <Link to="/login" style={{ color:'var(--accent)', textDecoration:'none', fontWeight:500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
