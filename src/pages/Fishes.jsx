
import React from 'react'
import api from '../api'
import { useToast } from '../hooks/useToast'
export default function Fishes() {
  const { show } = useToast()
  const [cats, setCats] = React.useState([])
  const [list, setList] = React.useState([])
  const [form, setForm] = React.useState({ name:'', category:'' })
  const load = ()=> api.get('/api/fishes').then(r=> setList(r.data))
  React.useEffect(()=>{ api.get('/api/categories').then(r=> setCats(r.data)); load() },[])
  const add = async ()=>{ if (!form.name || !form.category) return alert('Name & category required'); await api.post('/api/fishes', form); setForm({ name:'', category:'' }); load(); show('Fish added') }
  const update = async (f)=>{ await api.put('/api/fishes/'+f._id, { name:f.name, category:f.category?._id||f.category, active:f.active }); load(); show('Saved') }
  const del = async (id)=>{ await api.delete('/api/fishes/'+id); load(); show('Deleted') }
  return (
    <div className="space-y-3">
      <div className="card p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
        <div className="font-semibold">Add Fish</div>
        <input className="input" placeholder="Name" value={form.name} onChange={e=> setForm(f=>({...f, name:e.target.value}))} />
        <select className="select" value={form.category} onChange={e=> setForm(f=>({...f, category:e.target.value}))}>
          <option value="">Choose category…</option>
          {cats.map(c=> <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <button className="btn-primary" onClick={add}>Save</button>
      </div>
      <div className="card p-2 sm:p-3 overflow-x-auto">
        <table className="table table-sm min-w-[700px] sm:min-w-0">
          <thead><tr><th className="th">Name</th><th className="th">Category</th><th className="th">Active</th><th className="th">Actions</th></tr></thead>
          <tbody>
            {list.map(f=> (
              <tr key={f._id}>
                <td className="td"><input className="input" value={f.name} onChange={e=> f.name=e.target.value} /></td>
                <td className="td">{f.category?.name}</td>
                <td className="td"><button className="btn" onClick={()=> { f.active=!f.active; update(f) }}>{f.active?'Enabled':'Disabled'}</button></td>
                <td className="td">
                  <button className="btn" onClick={()=> update(f)}>Save</button>
                  <button className="btn" onClick={()=> del(f._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
