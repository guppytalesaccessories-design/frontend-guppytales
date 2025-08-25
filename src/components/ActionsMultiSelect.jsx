
import React from 'react'
import api from '../api'

export default function ActionsMultiSelect({ value=[], onChange, disabled=false }) {
  const [query, setQuery] = React.useState('')
  const [open, setOpen] = React.useState(false)
  const [suggestions, setSuggestions] = React.useState([])

  React.useEffect(()=>{
    let active = true
    const load = async ()=>{
      try {
        const res = await api.get('/api/suggested-actions/active?q=' + encodeURIComponent(query))
        if (active) setSuggestions(res.data || [])
      } catch { if (active) setSuggestions([]) }
    }
    load()
    return ()=> { active = false }
  }, [query])

  const add = (text)=> {
    if (disabled) return
    if (!value.includes(text)) onChange([...(value||[]), text])
    setQuery(''); setOpen(false)
  }
  const remove = (i)=> { if (disabled) return; onChange(value.filter((_,j)=> j!==i)) }

  return (
    <div>
      <div className={`border rounded-2xl p-2 ${disabled?'bg-slate-100':''}`}>
        <div className="flex flex-wrap gap-1 mb-1">
          {value.map((s,i)=>(
            <span key={i} className="badge">
              {s}
              {!disabled && <button className="ml-1 text-slate-500" onClick={()=> remove(i)}>&times;</button>}
            </span>
          ))}
        </div>
        <input
          className="input w-full"
          disabled={disabled}
          onFocus={()=> setOpen(true)}
          placeholder="Search actions…"
          value={query}
          onChange={e=> setQuery(e.target.value)}
        />
      </div>
      {open && !disabled && suggestions.length>0 && (
        <div className="border rounded-2xl mt-1 bg-white max-h-48 overflow-auto text-sm">
          {suggestions.map((s)=> (
            <div key={s._id} className="px-3 py-2 hover:bg-slate-50 cursor-pointer" onClick={()=> add(s.text)}>{s.text}</div>
          ))}
        </div>
      )}
    </div>
  )
}
