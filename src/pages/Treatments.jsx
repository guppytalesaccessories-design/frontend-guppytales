
import React from 'react'
import api from '../api'
import { useToast } from '../hooks/useToast'
export default function Treatments() {
  const { show } = useToast()
  const [diseases, setDiseases] = React.useState([])
  const [list, setList] = React.useState([])
  const [form, setForm] = React.useState({ name:'', disease:'', instructions:'' })
  const load = ()=> api.get('/api/treatments').then(r=> setList(r.data))
  React.useEffect(()=>{ api.get('/api/diseases').then(r=> setDiseases(r.data)); load() },[])
  const add = async ()=>{ if (!form.name || !form.disease) return alert('Name & disease required'); await api.post('/api/treatments', form); setForm({ name:'', disease:'', instructions:'' }); load(); show('Treatment added') }
  const update = async (t)=>{ await api.put('/api/treatments/'+t._id, { name:t.name, disease:t.disease?._id||t.disease, instructions:t.instructions }); load(); show('Saved') }
  const del = async (id)=>{ await api.delete('/api/treatments/'+id); load(); show('Deleted') }
  return (
    <div className="space-y-3">
      <div className="card p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
        <div className="font-semibold">Add Treatment</div>
        <input className="input" placeholder="Name" value={form.name} onChange={e=> setForm(f=>({...f, name:e.target.value}))} />
        <select className="select" value={form.disease} onChange={e=> setForm(f=>({...f, disease:e.target.value}))}>
          <option value="">Choose disease…</option>
          {diseases.map(d=> <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
        <input className="input" placeholder="Instructions" value={form.instructions} onChange={e=> setForm(f=>({...f, instructions:e.target.value}))} />
        <div className="col-span-4 flex justify-end gap-2">
          <button className="btn-primary" onClick={add}>Save</button>
        </div>
      </div>
      <div className="card p-2 sm:p-3 overflow-x-auto">
        <table className="table table-sm min-w-[800px] sm:min-w-0">
          <thead><tr><th className="th">Name</th><th className="th">Disease</th><th className="th">Instructions</th><th className="th">Actions</th></tr></thead>
          <tbody>
            {list.map(t=> (
              <tr key={t._id}>
                <td className="td"><input className="input" value={t.name} onChange={e=> t.name=e.target.value} /></td>
                <td className="td">{t.disease?.name}</td>
                <td className="td"><input className="input w-full" value={t.instructions||''} onChange={e=> t.instructions=e.target.value} /></td>
                <td className="td">
                  <button className="btn" onClick={()=> update(t)}>Save</button>
                  <button className="btn" onClick={()=> del(t._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
