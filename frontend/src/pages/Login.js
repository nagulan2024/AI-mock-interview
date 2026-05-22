import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BrainCircuit, Eye, EyeOff, LogIn } from 'lucide-react';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:20, position:'relative', zIndex:1 }}>
      <div style={{ width:'100%', maxWidth:420 }}>
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:10, marginBottom:16 }}>
            <BrainCircuit size={28} color="var(--accent)" />
            <span style={{ fontFamily:'Syne', fontWeight:800, fontSize:22 }}>Interview<span style={{color:'var(--accent)'}}>AI</span></span>
          </div>
          <h1 style={{ fontFamily:'Syne', fontSize:28, fontWeight:800, letterSpacing:'-0.5px', marginBottom:8 }}>Welcome back</h1>
          <p style={{ color:'var(--muted)', fontSize:14 }}>Sign in to continue your interview practice</p>
        </div>

        <div className="card card-lg">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position:'relative' }}>
                <input className="form-input" type={showPw ? 'text' : 'password'} placeholder="••••••••"
                  value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                  required style={{ paddingRight:44 }} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'var(--muted)', cursor:'pointer' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-gradient btn-lg" style={{ width:'100%', marginTop:8 }} disabled={loading}>
              {loading ? <span className="spinner" style={{width:20,height:20}} /> : <><LogIn size={18} /> Sign In</>}
            </button>
          </form>
        </div>

        <p style={{ textAlign:'center', marginTop:20, color:'var(--muted)', fontSize:14 }}>
          Don't have an account? <Link to="/register" style={{ color:'var(--accent)', textDecoration:'none', fontWeight:500 }}>Sign up free</Link>
        </p>

        {/* Demo hint */}
        <div style={{ marginTop:16, padding:12, background:'rgba(124,106,247,0.08)', borderRadius:10, border:'1px solid rgba(124,106,247,0.2)', fontSize:12, color:'var(--muted)', textAlign:'center' }}>
          💡 First time? <Link to="/register" style={{color:'var(--accent)', textDecoration:'none'}}>Create an account</Link> to get started
        </div>
      </div>
    </div>
  );
}
