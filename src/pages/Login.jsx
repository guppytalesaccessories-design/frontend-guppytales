
import React from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'

export default function Login() {
  const [username, setUsername] = React.useState('admin')
  const [password, setPassword] = React.useState('admin123')
  const [error, setError] = React.useState('')
  const { login } = useAuth()
  const { show } = useToast()
  const navigate = useNavigate()

  const submit = async (e)=>{
    e.preventDefault()
    setError('')
    try {
      const res = await api.post('/api/auth/login', { username, password })
      login(res.data.user, res.data.token)
      show('Logged in')
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    }
  }

  return (
    <div className="grid place-items-center h-[60vh]">
      <form onSubmit={submit} className="card p-6 w-full max-w-sm space-y-3 mx-2">
        <div className="text-xl font-bold text-[color:var(--primary)]">Welcome back</div>
        <input className="input w-full" placeholder="Username" value={username} onChange={e=> setUsername(e.target.value)} />
        <input className="input w-full" type="password" placeholder="Password" value={password} onChange={e=> setPassword(e.target.value)} />
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <button className="btn-primary w-full" type="submit">Login</button>
      </form>
    </div>
  )
}
