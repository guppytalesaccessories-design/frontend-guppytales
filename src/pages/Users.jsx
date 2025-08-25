
import React from 'react'
import api from '../api'
import { useToast } from '../hooks/useToast'
export default function Users() {
  const { show } = useToast()
  const [list, setList] = React.useState([])
  const [form, setForm] = React.useState({ name:'', username:'', password:'', role:'staff' })
  const load = ()=> api.get('/api/users').then(r=> setList(r.data))
  React.useEffect(()=>{ load() },[])
  const add = async ()=>{ if (!form.name || !form.username || !form.password) return alert('All fields required'); await api.post('/api/users', form); setForm({ name:'', username:'', password:'', role:'staff' }); load(); show('User added') }
  const update = async (u)=>{ await api.put('/api/users/'+u.id, u); load(); show('Saved') }
  return (
    <div className="space-y-3">
      <div className="card p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-5 gap-2 items-end">
        <div className="font-semibold">Add User</div>
        <input className="input" placeholder="Name" value={form.name} onChange={e=> setForm(f=>({...f, name:e.target.value}))} />
        <input className="input" placeholder="Username" value={form.username} onChange={e=> setForm(f=>({...f, username:e.target.value}))} />
        <input className="input" placeholder="Password" type="password" value={form.password} onChange={e=> setForm(f=>({...f, password:e.target.value}))} />
        <select className="select" value={form.role} onChange={e=> setForm(f=>({...f, role:e.target.value}))}>
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
        </select>
        <div className="col-span-5 flex justify-end gap-2">
          <button className="btn-primary" onClick={add}>Save</button>
        </div>
      </div>
      <div className="card p-2 sm:p-3 overflow-x-auto">
        <table className="table table-sm min-w-[900px] sm:min-w-0">
          <thead><tr><th className="th">Name</th><th className="th">Username</th><th className="th">Role</th><th className="th">Status</th><th className="th">New Password</th><th className="th">Actions</th></tr></thead>
          <tbody>
            {list.map(u=> (
              <tr key={u.id}>
                <td className="td"><input className="input" value={u.name} onChange={e=> u.name=e.target.value} /></td>
                <td className="td"><input className="input" value={u.username} onChange={e=> u.username=e.target.value} /></td>
                <td className="td">
                  <select className="select" value={u.role} onChange={e=> u.role=e.target.value}>
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="td"><button className="btn" onClick={()=> { u.enabled=!u.enabled; update(u) }}>{u.enabled?'Enabled':'Disabled'}</button></td>
                <td className="td"><input className="input" placeholder="Set new password" onChange={e=> u.password = e.target.value} /></td>
                <td className="td"><button className="btn" onClick={()=> update(u)}>Save</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
