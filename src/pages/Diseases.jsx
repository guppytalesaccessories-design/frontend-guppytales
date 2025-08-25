
import React from 'react'
import api from '../api'
import { useToast } from '../hooks/useToast'
export default function Diseases() {
  const { show } = useToast()
  const [list, setList] = React.useState([])
  const [form, setForm] = React.useState({ name:'', symptoms:'' })
  const load = ()=> api.get('/api/diseases').then(r=> setList(r.data))
  React.useEffect(()=>{ load() },[])
  const add = async ()=>{ if (!form.name) return alert('Name required'); const likelySymptoms = form.symptoms.split(',').map(s=> s.trim()).filter(Boolean); await api.post('/api/diseases', { name: form.name, likelySymptoms }); setForm({ name:'', symptoms:'' }); load(); show('Disease added') }
  const update = async (d)=>{ await api.put('/api/diseases/'+d._id, d); load(); show('Saved') }
  const del = async (id)=>{ await api.delete('/api/diseases/'+id); load(); show('Deleted') }
  return (
    <div className="space-y-3">
      <div className="card p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
        <div className="font-semibold">Add Disease</div>
        <input className="input" placeholder="Name" value={form.name} onChange={e=> setForm(f=>({...f, name:e.target.value}))} />
        <input className="input" placeholder="Likely symptoms (comma-separated)" value={form.symptoms} onChange={e=> setForm(f=>({...f, symptoms:e.target.value}))} />
        <div className="col-span-3 flex justify-end gap-2">
          <button className="btn-primary" onClick={add}>Save</button>
        </div>
      </div>
      <div className="card p-2 sm:p-3 overflow-x-auto">
        <table className="table table-sm min-w-[700px] sm:min-w-0">
          <thead><tr><th className="th">Name</th><th className="th">Likely Symptoms</th><th className="th">Actions</th></tr></thead>
          <tbody>
            {list.map(d=> (
              <tr key={d._id}>
                <td className="td"><input className="input" value={d.name} onChange={e=> d.name=e.target.value} /></td>
                <td className="td"><input className="input w-full" value={(d.likelySymptoms||[]).join(', ')} onChange={e=> d.likelySymptoms = e.target.value.split(',').map(s=> s.trim()).filter(Boolean)} /></td>
                <td className="td">
                  <button className="btn" onClick={()=> update(d)}>Save</button>
                  <button className="btn" onClick={()=> del(d._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
