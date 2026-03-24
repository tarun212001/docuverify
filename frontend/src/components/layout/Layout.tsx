import { Outlet, NavLink } from 'react-router-dom'

export default function Layout() {
  return (
    <div style={{ minHeight: '100vh' }}>
      <nav style={{ background: '#111827', padding: '0 32px', display: 'flex', alignItems: 'center', height: 60, borderBottom: '1px solid rgba(255,255,255,0.07)', gap: 24 }}>
        <span style={{ fontWeight: 800, fontSize: 18, color: '#fff' }}>Copart<span style={{ color: '#1e6bff' }}>Verify</span></span>
        {(['/', '/upload', '/documents'] as const).map((path, i) => (
          <NavLink key={path} to={path} style={({ isActive }) => ({ color: isActive ? '#fff' : '#8a95a8', textDecoration: 'none', fontSize: 14 })}>
            {['Dashboard', 'Upload', 'Documents'][i]}
          </NavLink>
        ))}
      </nav>
      <main style={{ padding: 32 }}>
        <Outlet />
      </main>
    </div>
  )
}
