
import React from 'react'
import dayjs from 'dayjs'
import api from '../api'
import { Line } from 'react-chartjs-2'
import { Chart as ChartJS, LineElement, PointElement, CategoryScale, LinearScale, Legend, Tooltip } from 'chart.js'
ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Legend, Tooltip)

const COLORS = {
  ammonia: '#1d9bf0',      // blue
  mortality: '#f91880',    // pink
  ph: '#7856ff',           // purple
  temperature: '#ff7a00',  // orange
  oxygen: '#17bf63'        // green
}

export default function Analytics() {
  const [fishes, setFishes] = React.useState([])
  const [fish, setFish] = React.useState('')
  const [from, setFrom] = React.useState(dayjs().subtract(7,'day').format('YYYY-MM-DD'))
  const [to, setTo] = React.useState(dayjs().format('YYYY-MM-DD'))
  const [data, setData] = React.useState([])

  React.useEffect(()=>{ api.get('/api/fishes').then(r=> setFishes(r.data)) },[])
  React.useEffect(()=>{
    if (!fish) return setData([])
    const qs = new URLSearchParams({ from, to, fish })
    api.get('/api/observations?'+qs.toString()).then(r=> setData(r.data))
  }, [fish, from, to])

  const labels = data.map(d => dayjs(d.date).format('YYYY-MM-DD'))
  const make = (key, label, color)=> ({ 
    labels, 
    datasets: [{ label, data: data.map(d=> d[key] ?? null), borderColor: color, backgroundColor: color, fill:false, tension:0.2 }] 
  })
  const combined = {
    labels,
    datasets: [
      { label:'Ammonia', data:data.map(d=> d.ammonia ?? null), borderColor: COLORS.ammonia, backgroundColor: COLORS.ammonia, fill:false, tension:0.2 },
      { label:'Mortality', data:data.map(d=> d.mortality ?? null), borderColor: COLORS.mortality, backgroundColor: COLORS.mortality, fill:false, tension:0.2 },
      { label:'pH', data:data.map(d=> d.ph ?? null), borderColor: COLORS.ph, backgroundColor: COLORS.ph, fill:false, tension:0.2 },
      { label:'Temperature', data:data.map(d=> d.temperature ?? null), borderColor: COLORS.temperature, backgroundColor: COLORS.temperature, fill:false, tension:0.2 },
      { label:'Oxygen %', data:data.map(d=> d.oxygenSaturation ?? null), borderColor: COLORS.oxygen, backgroundColor: COLORS.oxygen, fill:false, tension:0.2 },
    ]
  }

  return (
    <div className="space-y-3">
      <div className="card p-3 flex gap-2 items-end">
        <div className="font-semibold text-lg mr-auto">Analytics</div>
        <select className="select" value={fish} onChange={e=> setFish(e.target.value)}>
          <option value="">Choose fish…</option>
          {fishes.map(f=> <option key={f._id} value={f._id}>{f.name}</option>)}
        </select>
        <label className="text-xs">From<input className="input" type="date" value={from} onChange={e=> setFrom(e.target.value)} /></label>
        <label className="text-xs">To<input className="input" type="date" value={to} onChange={e=> setTo(e.target.value)} /></label>
      </div>
      {fish && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-3">
          <div className="card p-3"><div className="font-medium mb-2">Ammonia</div><Line data={make('ammonia', 'Ammonia', COLORS.ammonia)} options={{ responsive:true, maintainAspectRatio:false }} height={220} /></div>
          <div className="card p-3"><div className="font-medium mb-2">Mortality</div><Line data={make('mortality', 'Mortality', COLORS.mortality)} options={{ responsive:true, maintainAspectRatio:false }} height={220} /></div>
          <div className="card p-3"><div className="font-medium mb-2">pH</div><Line data={make('ph', 'pH', COLORS.ph)} options={{ responsive:true, maintainAspectRatio:false }} height={220} /></div>
          <div className="card p-3"><div className="font-medium mb-2">Temperature</div><Line data={make('temperature', 'Temperature', COLORS.temperature)} options={{ responsive:true, maintainAspectRatio:false }} height={220} /></div>
          <div className="card p-3"><div className="font-medium mb-2">Oxygen Saturation</div><Line data={make('oxygenSaturation', 'Oxygen Saturation', COLORS.oxygen)} options={{ responsive:true, maintainAspectRatio:false }} height={220} /></div>
          <div className="card p-3 lg:col-span-2"><div className="font-medium mb-2">All Metrics (combined)</div><Line data={combined} options={{ responsive:true, maintainAspectRatio:false }} height={280} /></div>
        </div>
      )}
    </div>
  )
}
