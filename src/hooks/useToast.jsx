
import React from 'react'
const ToastCtx = React.createContext(null)
export function ToastProvider({ children }) {
  const [msg, setMsg] = React.useState('')
  const [visible, setVisible] = React.useState(false)
  const show = (text)=> { setMsg(text); setVisible(true); setTimeout(()=> setVisible(false), 2200) }
  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      {visible && <div className="toast">{msg}</div>}
    </ToastCtx.Provider>
  )
}
export function useToast(){ return React.useContext(ToastCtx) || { show: ()=>{} } }
