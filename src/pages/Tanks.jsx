
import React from 'react'
import api from '../api'
import { useToast } from '../hooks/useToast'
export default function Tanks() {
  const { show } = useToast()
  const [list, setList] = React.useState([])
  const [form, setForm] = React.useState({ name:'', location:'' })
  const load = ()=> api.get('/api/tanks').then(r=> setList(r.data))
  React.useEffect(()=>{ load() },[])
  const add = async ()=>{ if (!form.name) return alert('Name required'); await api.post('/api/tanks', form); setForm({ name:'', location:'' }); load(); show('Tank added') }
  const save = async (t)=>{ await api.put('/api/tanks/'+t._id, t); load(); show('Saved') }
  const del = async (id)=>{ await api.delete('/api/tanks/'+id); load(); show('Deleted') }
  return (
    <div className="space-y-3">
      <div className="card p-3 sm:p-4 flex gap-2 items-end flex-wrap">
        <div className="font-semibold text-lg mr-auto">Tanks</div>
        <input className="input" placeholder="Name" value={form.name} onChange={e=> setForm(f=>({...f, name:e.target.value}))} />
        <input className="input" placeholder="Location" value={form.location} onChange={e=> setForm(f=>({...f, location:e.target.value}))} />
        <button className="btn-primary" onClick={add}>Add Tank</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map(t=> (
          <div key={t._id} className="card p-3 space-y-2">
            <input className="input w-full" value={t.name} onChange={e=> t.name=e.target.value} />
            <input className="input w-full" placeholder="Location" value={t.location||''} onChange={e=> t.location=e.target.value} />
            <div className="flex gap-2">
              <button className="btn" onClick={()=> save(t)}>Save</button>
              <button className="btn" onClick={()=> del(t._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
