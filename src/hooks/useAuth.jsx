
import React from 'react'
const Ctx = React.createContext(null)
export function AuthProvider({ children }) {
  const [user, setUser] = React.useState(()=> {
    const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null
  })
  const login = (u, token)=> { localStorage.setItem('user', JSON.stringify(u)); localStorage.setItem('token', token); setUser(u) }
  const logout = ()=> { localStorage.removeItem('user'); localStorage.removeItem('token'); setUser(null) }
  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>
}
export function useAuth(){ return React.useContext(Ctx) || { user:null, login:()=>{}, logout:()=>{} } }
