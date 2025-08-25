
import React from 'react'
import dayjs from 'dayjs'
import api, { API_BASE } from '../api'
import Modal from '../components/Modal'
import ChipsInput from '../components/ChipsInput'
import ActionsMultiSelect from '../components/ActionsMultiSelect'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'

function useLoad(path, deps=[]) {
  const [data, setData] = React.useState([])
  React.useEffect(()=>{
    let mounted = true
    api.get(path).then(res=> mounted && setData(res.data)).catch(()=>{})
    return ()=> { mounted = false }
  }, deps)
  return data
}

export default function Observations() {
  const { user } = useAuth()
  const { show } = useToast()
  const [filters, setFilters] = React.useState({ date: dayjs().format('YYYY-MM-DD'), from:'', to:'', tank:'', fish:'' })
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState(null)
  const [openMetric, setOpenMetric] = React.useState(false)

  const tanks = useLoad('/api/tanks', [])
  const fishes = useLoad('/api/fishes', [])
  const metrics = useLoad('/api/metrics', [])
  const suggested = useLoad('/api/suggested-actions/active', [])

  const qs = new URLSearchParams()
  if (filters.from || filters.to) { if(filters.from) qs.append('from', filters.from); if(filters.to) qs.append('to', filters.to) } else if (filters.date) qs.append('date', filters.date)
  if (filters.tank) qs.append('tank', filters.tank)
  if (filters.fish) qs.append('fish', filters.fish)

  const [rows, setRows] = React.useState([])
  const loadRows = ()=> api.get('/api/observations?'+qs.toString()).then(r=> setRows(r.data))
  React.useEffect(()=>{ loadRows() }, [filters.date, filters.from, filters.to, filters.tank, filters.fish])

  const exportCsv = ()=> {
    const token = localStorage.getItem('token') || ''
    const url = API_BASE + '/api/observations/export?' + qs.toString() + (qs.toString() ? '&' : '') + 'token=' + encodeURIComponent(token)
    window.location.href = url
  }

  return (
    <div className="space-y-3">
      <div className="card p-3 sm:p-4 flex flex-wrap gap-2 items-end">
        <div className="font-semibold text-lg mr-auto">Observations</div>
        <div className="flex gap-2 items-end flex-wrap">
          <label className="text-xs">Date<input className="input" type="date" value={filters.date} onChange={e=> setFilters(f=>({...f, date:e.target.value, from:'', to:''}))} /></label>
          <label className="text-xs">From<input className="input" type="date" value={filters.from} onChange={e=> setFilters(f=>({...f, from:e.target.value, date:''}))} /></label>
          <label className="text-xs">To<input className="input" type="date" value={filters.to} onChange={e=> setFilters(f=>({...f, to:e.target.value, date:''}))} /></label>
          <select className="select" value={filters.tank} onChange={e=> setFilters(f=>({...f, tank:e.target.value}))}>
            <option value="">All Tanks</option>
            {tanks.map(t=> <option key={t._id} value={t._id}>{t.name}</option>)}
          </select>
          <select className="select" value={filters.fish} onChange={e=> setFilters(f=>({...f, fish:e.target.value}))}>
            <option value="">All Fish</option>
            {fishes.map(x=> <option key={x._id} value={x._id}>{x.name}</option>)}
          </select>
          <button className="btn" onClick={exportCsv}>Export</button>
          <button className="btn" onClick={()=> setOpenMetric(true)}>Manage Metrics</button>
          <button className="btn-primary" onClick={()=> { setEditing(null); setOpen(true) }}>Add Observation</button>
        </div>
      </div>

      <div className="card p-2 sm:p-3 overflow-x-auto">
        <table className="table table-sm min-w-[800px] sm:min-w-0">
          <thead>
            <tr>
              <th className="th">Date</th>
              <th className="th">Tank</th>
              <th className="th">Fish</th>
              <th className="th">pH</th>
              <th className="th">Ammonia</th>
              <th className="th">Temp</th>
              <th className="th">Oxygen %</th>
              <th className="th">Mortality</th>
              <th className="th">Symptoms</th>
              <th className="th">Suggested Actions</th>
              <th className="th">Approved</th>
              <th className="th">Edit</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r=> (
              <tr key={r._id} className="hover:bg-slate-50">
                <td className="td">{dayjs(r.date).format('YYYY-MM-DD')}</td>
                <td className="td">{r.tank?.name}</td>
                <td className="td">{r.fish?.name || '-'}</td>
                <td className="td">{r.ph ?? '-'}</td>
                <td className="td">{r.ammonia ?? '-'}</td>
                <td className="td">{r.temperature ?? '-'}</td>
                <td className="td">{r.oxygenSaturation ?? '-'}</td>
                <td className="td">{r.mortality ?? 0}</td>
                <td className="td">{(r.symptoms||[]).map((s,i)=> <span key={i} className="badge mr-1">{s}</span>)}</td>
                <td className="td">
                  {(r.suggestedActions||[]).map((s,i)=> <span key={i} className="badge mr-1">{s}</span>)}
                </td>
                <td className="td">{r.actionApproved ? '✔️' : '—'}</td>
                <td className="td"><button className="btn" onClick={()=> { setEditing(r); setOpen(true) }}>Edit</button></td>
              </tr>
            ))}
            {rows.length===0 && <tr><td className="td" colSpan="12">No observations</td></tr>}
          </tbody>
        </table>
      </div>

      <AddObservationModal
        open={open}
        onClose={()=> setOpen(false)}
        onSaved={()=> { setOpen(false); show('Saved'); loadRows() }}
        editing={editing}
        tanks={tanks}
        fishes={fishes}
        metrics={metrics}
        user={user}
      />
      <ManageMetricsModal open={openMetric} onClose={()=> setOpenMetric(false)} />
    </div>
  )
}

function AddObservationModal({ open, onClose, onSaved, editing, tanks, fishes, metrics, user }) {
  const empty = {
    date: dayjs().format('YYYY-MM-DD'),
    tank:'', fish:'', ph:'', ammonia:'', temperature:'', oxygenSaturation:'', mortality:'0',
    symptoms:[], suggestedActions:[], values:{}
  }
  const [form, setForm] = React.useState(empty)
  React.useEffect(()=>{
    if (editing) {
      setForm({
        date: dayjs(editing.date).format('YYYY-MM-DD'),
        tank: editing.tank?._id || editing.tank,
        fish: editing.fish?._id || editing.fish || '',
        ph: editing.ph ?? '',
        ammonia: editing.ammonia ?? '',
        temperature: editing.temperature ?? '',
        oxygenSaturation: editing.oxygenSaturation ?? '',
        mortality: editing.mortality ?? '0',
        symptoms: editing.symptoms || [],
        suggestedActions: editing.suggestedActions || [],
        values: (editing.values||[]).reduce((acc,v)=> ({...acc, [v.metric?._id||v.metric]: v.value }), {})
      })
    } else {
      setForm(empty)
      if (tanks[0]) setForm(f=>({...f, tank: tanks[0]._id}))
    }
  }, [editing, open, tanks])

  const save = async ()=>{
    const values = Object.entries(form.values).filter(([,v])=> v !== '' && v != null).map(([metric, value])=> ({ metric, value: Number(value) }))
    if (!form.date || !form.tank) return alert('Date and Tank are required')
    if (form.ph !== '' && (Number(form.ph) < 0 || Number(form.ph) > 14)) return alert('pH must be between 0 and 14')

    const payload = {
      date: form.date, tank: form.tank, fish: form.fish || null,
      ph: form.ph===''?null:Number(form.ph),
      ammonia: form.ammonia===''?null:Number(form.ammonia),
      temperature: form.temperature===''?null:Number(form.temperature),
      oxygenSaturation: form.oxygenSaturation===''?null:Number(form.oxygenSaturation),
      mortality: form.mortality===''?0:Number(form.mortality),
      values, symptoms: form.symptoms, suggestedActions: form.suggestedActions
    }

    if (editing) await api.put('/api/observations/'+editing._id, payload)
    else await api.post('/api/observations', payload)
    onSaved?.()
  }

  const canEditSuggested = React.useMemo(()=>{
    if (user?.role === 'admin') return true
    if (!editing) return true
    if (editing.actionApproved) return false
    if ((editing.suggestedActions||[]).length > 0) return false
    return true
  }, [user, editing])

  return (
    <Modal open={open} onClose={onClose} width="max-w-4xl" title={editing?'Edit Observation':'Add Observation'}>
      <div className="grid grid-cols-3 gap-3">
        <label className="text-xs">Date<input className="input w-full" type="date" value={form.date} onChange={e=> setForm(f=>({...f, date:e.target.value}))} /></label>
        <label className="text-xs">Tank<select className="select w-full" value={form.tank} onChange={e=> setForm(f=>({...f, tank:e.target.value}))}>
          {tanks.map(t=> <option key={t._id} value={t._id}>{t.name}</option>)}
        </select></label>
        <label className="text-xs">Fish<select className="select w-full" value={form.fish} onChange={e=> setForm(f=>({...f, fish:e.target.value}))}>
          <option value="">—</option>
          {fishes.map(x=> <option key={x._id} value={x._id}>{x.name}</option>)}
        </select></label>

        <label className="text-xs">pH<input className="input w-full" type="number" step="0.01" min="0" max="14" value={form.ph} onChange={e=> setForm(f=>({...f, ph:e.target.value}))} /></label>
        <label className="text-xs">Ammonia (ppm)<input className="input w-full" type="number" step="0.01" min="0" value={form.ammonia} onChange={e=> setForm(f=>({...f, ammonia:e.target.value}))} /></label>
        <label className="text-xs">Temperature (°C)<input className="input w-full" type="number" step="0.1" value={form.temperature} onChange={e=> setForm(f=>({...f, temperature:e.target.value}))} /></label>
        <label className="text-xs">Oxygen Saturation (%)<input className="input w-full" type="number" step="0.1" min="0" max="100" value={form.oxygenSaturation} onChange={e=> setForm(f=>({...f, oxygenSaturation:e.target.value}))} /></label>
        <label className="text-xs">Mortality<input className="input w-full" type="number" step="1" min="0" value={form.mortality} onChange={e=> setForm(f=>({...f, mortality:e.target.value}))} /></label>

        <div className="col-span-3">
          <div className="text-xs mb-1">Suggested Actions {(!canEditSuggested) && <span className="text-slate-500">(locked)</span>}</div>
          <ActionsMultiSelect value={form.suggestedActions} onChange={(v)=> setForm(f=>({...f, suggestedActions:v}))} disabled={!canEditSuggested} />
        </div>

        <div className="col-span-3">
          <div className="text-xs mb-1">Symptoms</div>
          <ChipsInput value={form.symptoms} onChange={(v)=> setForm(f=>({...f, symptoms:v}))} />
        </div>

        <div className="col-span-3">
          <div className="text-xs mb-1">Additional Metrics</div>
          <div className="grid grid-cols-3 gap-2">
            {metrics.filter(m=> !['ph','ammonia','temperature','oxygenSaturation','mortality'].includes(m.name)).map(m=> (
              <label key={m._id} className="text-xs">{m.label}{m.unit?(' ('+m.unit+')'):''}
                <input className="input w-full" type="number"
                  step={m.decimals>0 ? ('0.' + '0'.repeat(m.decimals-1) + '1') : '1'}
                  value={form.values[m._id] ?? ''}
                  onChange={e=> setForm(f=>({...f, values: { ...f.values, [m._id]: e.target.value }}))} />
              </label>
            ))}
          </div>
        </div>
      </div>
      <div className="pt-3 flex justify-end gap-2">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn-primary" onClick={save}>Save</button>
      </div>
    </Modal>
  )
}

function ManageMetricsModal({ open, onClose }) {
  const [list, setList] = React.useState([])
  const [form, setForm] = React.useState({ name:'', label:'', unit:'', decimals:2 })
  const load = ()=> api.get('/api/metrics').then(r=> setList(r.data))
  React.useEffect(()=>{ if(open) load() },[open])
  const add = async ()=>{
    if (!form.name || !form.label) return alert('name and label required')
    await api.post('/api/metrics', form); setForm({ name:'', label:'', unit:'', decimals:2 }); load()
  }
  const del = async (id)=>{ await api.delete('/api/metrics/'+id); load() }
  return (
    <Modal open={open} onClose={onClose} width="max-w-xl" title="Manage Metrics">
      <div className="grid grid-cols-4 gap-2">
        <input className="input" placeholder="name (key)" value={form.name} onChange={e=> setForm(f=>({...f, name:e.target.value}))} />
        <input className="input" placeholder="Label" value={form.label} onChange={e=> setForm(f=>({...f, label:e.target.value}))} />
        <input className="input" placeholder="Unit" value={form.unit} onChange={e=> setForm(f=>({...f, unit:e.target.value}))} />
        <input className="input" type="number" placeholder="Decimals" value={form.decimals} onChange={e=> setForm(f=>({...f, decimals:Number(e.target.value)}))} />
      </div>
      <div className="flex justify-end gap-2 mt-2">
        <button className="btn" onClick={onClose}>Close</button>
        <button className="btn-primary" onClick={add}>Add</button>
      </div>
      <div className="mt-3 overflow-auto">
        <table className="table table-sm min-w-[800px] sm:min-w-0">
          <thead><tr><th className="th">Label</th><th className="th">Unit</th><th className="th">Key</th><th className="th"></th></tr></thead>
          <tbody>
            {list.map(m=> (
              <tr key={m._id}>
                <td className="td">{m.label}</td>
                <td className="td">{m.unit||'-'}</td>
                <td className="td">{m.name}</td>
                <td className="td"><button className="btn" onClick={()=> del(m._id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  )
}
