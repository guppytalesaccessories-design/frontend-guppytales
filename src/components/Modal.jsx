
import React from 'react'
export default function Modal({ open, onClose, children, width='max-w-3xl', title='Dialog' }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/30 grid place-items-center z-50">
      <div className={`card w-full ${width} max-h-[80vh] overflow-auto`}>
        <div className="p-3 border-b flex items-center">
          <div className="font-medium">{title}</div>
          <button onClick={onClose} className="ml-auto btn">Close</button>
        </div>
        <div className="p-3">{children}</div>
      </div>
    </div>
  )
}
