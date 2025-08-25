
import React from 'react'
import api from '../api'
import { useToast } from '../hooks/useToast'
export default function SuggestedActions() {
  const { show } = useToast()
  const [list, setList] = React.useState([])
  const [text, setText] = React.useState('')
  const load = ()=> api.get('/api/suggested-actions').then(r=> setList(r.data))
  React.useEffect(()=>{ load() },[])
  const add = async ()=>{ if (!text.trim()) return; await api.post('/api/suggested-actions', { text, active:true }); setText(''); load(); show('Added') }
  const toggle = async (a)=>{ await api.put('/api/suggested-actions/'+a._id, { active: !a.active }); load(); show('Updated') }
  const del = async (id)=>{ await api.delete('/api/suggested-actions/'+id); load(); show('Deleted') }
  return (
    <div className="space-y-3">
      <div className="card p-3 sm:p-4 flex gap-2 items-end flex-wrap">
        <div className="font-semibold text-lg mr-auto">Suggested Actions (Admin)</div>
        <input className="input" placeholder="New action" value={text} onChange={e=> setText(e.target.value)} />
        <button className="btn-primary" onClick={add}>Add</button>
      </div>
      <div className="card p-2 sm:p-3 overflow-x-auto">
        <table className="table table-sm min-w-[600px] sm:min-w-0">
          <thead><tr><th className="th">Action</th><th className="th">Status</th><th className="th">Actions</th></tr></thead>
          <tbody>
            {list.map(a=> (
              <tr key={a._id}>
                <td className="td">{a.text}</td>
                <td className="td">{a.active ? 'Active' : 'Inactive'}</td>
                <td className="td">
                  <button className="btn" onClick={()=> toggle(a)}>{a.active? 'Disable':'Enable'}</button>
                  <button className="btn" onClick={()=> del(a._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
