
import React from 'react'
import api from '../api'
export default function ChipsInput({ value=[], onChange }) {
  const [input, setInput] = React.useState('')
  const [suggestions, setSuggestions] = React.useState([])
  React.useEffect(()=>{
    let active = true
    const run = async ()=>{
      if (!input) return setSuggestions([])
      try {
        const res = await api.get('/api/diseases/symptoms?q=' + encodeURIComponent(input))
        if (active) setSuggestions(res.data || [])
      } catch { setSuggestions([]) }
    }
    run()
    return ()=> { active = false }
  }, [input])
  const add = (text)=> {
    text = text.trim()
    if (!text) return
    if (!value.includes(text)) onChange([...(value||[]), text])
    setInput('')
  }
  const remove = (i)=> onChange(value.filter((_,j)=> j!==i))
  return (
    <div>
      <div className="flex flex-wrap gap-1 mb-2">
        {value.map((s,i)=>(
          <span key={i} className="badge">
            {s}
            <button className="ml-1 text-slate-500" onClick={()=> remove(i)}>&times;</button>
          </span>
        ))}
      </div>
      <input className="input w-full" placeholder="Type symptom and press Enter"
        value={input} onChange={e=> setInput(e.target.value)}
        onKeyDown={e=> { if (e.key==='Enter'){ e.preventDefault(); add(input) } }} />
      {suggestions.length>0 && (
        <div className="border rounded-2xl mt-1 bg-white max-h-40 overflow-auto text-sm">
          {suggestions.slice(0,8).map((s,i)=>(
            <div key={i} className="px-3 py-2 hover:bg-slate-50 cursor-pointer" onClick={()=> add(s)}>{s}</div>
          ))}
        </div>
      )}
    </div>
  )
}
