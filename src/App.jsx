
import React from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Observations from './pages/Observations'
import Tanks from './pages/Tanks'
import Categories from './pages/Categories'
import Fishes from './pages/Fishes'
import Diseases from './pages/Diseases'
import Treatments from './pages/Treatments'
import Users from './pages/Users'
import Analytics from './pages/Analytics'
import Login from './pages/Login'
import SuggestedActions from './pages/SuggestedActions'
import { useAuth } from './hooks/useAuth'

export default function App() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = React.useState(false)

  const NavLinks = () => (
    <>
      <Link className="btn w-full sm:w-auto" to="/" onClick={()=> setOpen(false)}>Observations</Link>
      <Link className="btn w-full sm:w-auto" to="/tanks" onClick={()=> setOpen(false)}>Tanks</Link>
      <Link className="btn w-full sm:w-auto" to="/categories" onClick={()=> setOpen(false)}>Categories</Link>
      <Link className="btn w-full sm:w-auto" to="/fishes" onClick={()=> setOpen(false)}>Fishes</Link>
      {user?.role === 'admin' && <Link className="btn w-full sm:w-auto" to="/diseases" onClick={()=> setOpen(false)}>Diseases</Link>}
      {user?.role === 'admin' && <Link className="btn w-full sm:w-auto" to="/treatments" onClick={()=> setOpen(false)}>Treatments</Link>}
      {user?.role === 'admin' && <Link className="btn w-full sm:w-auto" to="/users" onClick={()=> setOpen(false)}>Users</Link>}
      {user?.role === 'admin' && <Link className="btn w-full sm:w-auto" to="/suggested-actions" onClick={()=> setOpen(false)}>Suggested Actions</Link>}
      <Link className="btn w-full sm:w-auto" to="/analytics" onClick={()=> setOpen(false)}>Analytics</Link>
    </>
  )

  return (
    <div>
      <header className="topbar">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-2">
          <button className="sm:hidden btn p-2" onClick={()=> setOpen(v=> !v)} aria-label="Menu">☰</button>
          <div className="font-semibold text-xl text-[color:var(--primary)]">FishCare</div>
          {user && (
            <nav className="hidden sm:flex items-center gap-2 text-sm ml-4">
              <NavLinks />
            </nav>
          )}
          <div className="ml-auto">{user ? (
            <button className="btn" onClick={()=> { logout(); navigate('/login') }}>Logout</button>
          ) : <Link className="btn" to="/login">Login</Link>}</div>
        </div>
        {user && open && (
          <div className="sm:hidden border-t" style={{borderColor: 'var(--border)'}}>
            <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-2">
              <NavLinks />
            </div>
          </div>
        )}
      </header>
      <main className="max-w-6xl mx-auto px-2 sm:px-4 py-4">
        <Routes>
          <Route path="/" element={<Observations />} />
          <Route path="/tanks" element={<Tanks />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/fishes" element={<Fishes />} />
          <Route path="/diseases" element={<Diseases />} />
          <Route path="/treatments" element={<Treatments />} />
          <Route path="/users" element={<Users />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/login" element={<Login />} />
          <Route path="/suggested-actions" element={<SuggestedActions />} />
        </Routes>
      </main>
    </div>
  )
}
