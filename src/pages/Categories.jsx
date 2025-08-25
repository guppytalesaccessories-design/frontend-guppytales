
import React from 'react'
import api from '../api'
import { useToast } from '../hooks/useToast'

export default function Categories() {
  const { show } = useToast()
  const [list, setList] = React.useState([])
  const [metrics, setMetrics] = React.useState([])
  const [name, setName] = React.useState('')
  const [ranges, setRanges] = React.useState([])

  const load = ()=> api.get('/api/categories').then(r=> setList(r.data))
  React.useEffect(()=>{ load(); api.get('/api/metrics').then(r=> setMetrics(r.data)) },[])

  const addAllMetrics = ()=> {
    setRanges(metrics.map(m => ({ metric:m._id, min:'', max:'' })))
  }
  const addRange = ()=> setRanges(r=> [...r, { metric:'', min:'', max:'' }])
  const save = async ()=>{
    if (!name) return alert('Name required')
    const safeRanges = ranges.filter(r=> r.metric && r.min!=='' && r.max!=='').map(r=> ({ metric:r.metric, min:Number(r.min), max:Number(r.max) }))
    await api.post('/api/categories', { name, safeRanges })
    setName(''); setRanges([]); load(); show('Category added')
  }
  const del = async (id)=> { await api.delete('/api/categories/'+id); load(); show('Deleted') }

  const saveRow = async (c)=>{
    const payload = {
      name: c.name,
      safeRanges: (c.safeRanges||[]).map(sr => ({ metric: sr.metric?._id || sr.metric, min: Number(sr.min), max: Number(sr.max) }))
    }
    await api.put('/api/categories/'+c._id, payload)
    load(); show('Saved')
  }

  const addMissingToRow = (c)=>{
    const have = new Set((c.safeRanges||[]).map(sr => (sr.metric?._id||sr.metric)))
    const missing = metrics.filter(m => !have.has(m._id)).map(m => ({ metric:m._id, min:'', max:'' }))
    c.safeRanges = [...(c.safeRanges||[]), ...missing]
    setList(list.map(x => x._id === c._id ? c : x))
  }

  return (
    <div className="space-y-3">
      <div className="card p-3 sm:p-4 space-y-2">
        <div className="font-semibold">Add Category</div>
        <div className="grid grid-cols-4 gap-2 items-end">
          <input className="input col-span-2" placeholder="Category name" value={name} onChange={e=> setName(e.target.value)} />
          <button className="btn" onClick={addRange}>Add Range</button>
          <button className="btn" onClick={addAllMetrics}>Add all metrics</button>
        </div>
        <div className="overflow-auto mt-2">
          <table className="table">
            <thead><tr><th className="th">Metric</th><th className="th">Min</th><th className="th">Max</th><th className="th"></th></tr></thead>
            <tbody>
              {ranges.map((r,i)=>(
                <tr key={i}>
                  <td className="td">
                    <select className="select w-full" value={r.metric} onChange={e=> setRanges(rs=> rs.map((x,j)=> j===i? {...x, metric:e.target.value}:x))}>
                      <option value="">Choose…</option>
                      {metrics.map(m=> <option key={m._id} value={m._id}>{m.label}</option>)}
                    </select>
                  </td>
                  <td className="td"><input className="input" type="number" value={r.min} onChange={e=> setRanges(rs=> rs.map((x,j)=> j===i? {...x, min:e.target.value}:x))} /></td>
                  <td className="td"><input className="input" type="number" value={r.max} onChange={e=> setRanges(rs=> rs.map((x,j)=> j===i? {...x, max:e.target.value}:x))} /></td>
                  <td className="td"><button className="btn" onClick={()=> setRanges(rs=> rs.filter((_,j)=> j!==i))}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-end">
          <button className="btn-primary" onClick={save}>Save Category</button>
        </div>
      </div>

      <div className="card p-2 sm:p-3">
        <div className="font-semibold mb-2">Categories</div>
        <table className="table">
          <thead><tr><th className="th">Name</th><th className="th">Ranges</th><th className="th">Actions</th></tr></thead>
          <tbody>
            {list.map(c=> (
              <tr key={c._id} className="align-top">
                <td className="td"><input className="input w-full" value={c.name} onChange={e=> c.name=e.target.value} /></td>
                <td className="td">
                  {(c.safeRanges||[]).map((sr,i)=> (
                    <div key={i} className="flex gap-2 items-center mb-1">
                      <span className="min-w-[140px]">{sr.metric?.label || 'Metric'}</span>
                      <input className="input w-24" type="number" value={sr.min} onChange={e=> sr.min=e.target.value} />
                      <input className="input w-24" type="number" value={sr.max} onChange={e=> sr.max=e.target.value} />
                    </div>
                  ))}
                  <div className="mt-2">
                    <button className="btn" onClick={()=> addMissingToRow(c)}>Add missing metrics</button>
                  </div>
                </td>
                <td className="td">
                  <button className="btn" onClick={()=> saveRow(c)}>Save</button>
                  <button className="btn" onClick={()=> del(c._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
