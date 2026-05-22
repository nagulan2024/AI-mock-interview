import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Mic, BarChart2, History, User, LogOut,
  Menu, X, BrainCircuit, Play
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/setup', icon: Play, label: 'New Interview' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/analytics', icon: BarChart2, label: 'Analytics' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {open && <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.6)',zIndex:99 }} onClick={() => setOpen(false)} />}

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <h1><BrainCircuit size={16} style={{display:'inline',marginRight:6,color:'var(--accent)'}} />Interview<span>AI</span></h1>
          <p>MERN STACK PLATFORM</p>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setOpen(false)}>
              <Icon className="nav-icon" size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div style={{ padding:'12px', background:'var(--card)', borderRadius:12, marginBottom:8 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent),var(--accent2))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,fontWeight:700,flexShrink:0 }}>
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:13,fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{user.name}</div>
                  <div style={{ fontSize:11,color:'var(--muted)' }}>{user.experienceLevel}</div>
                </div>
              </div>
            </div>
          )}
          <button className="nav-link" onClick={handleLogout} style={{ color:'var(--danger)', width:'100%' }}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        {/* Mobile header */}
        <div style={{ display:'none', alignItems:'center', justifyContent:'space-between', marginBottom:20, '@media(max-width:900px)':{display:'flex'} }}>
          <button onClick={() => setOpen(true)} style={{ background:'none',border:'none',color:'var(--text)',cursor:'pointer' }}>
            <Menu size={24} />
          </button>
        </div>
        {children}
      </main>
    </div>
  );
}
