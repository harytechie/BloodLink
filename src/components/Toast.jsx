import { useEffect, useRef, useState } from 'react'

export default function Toast({ message, visible }) {
  if (!visible) return null
  return (
    <div className="fixed bottom-8 right-8 z-[9999] bg-primary text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 font-bold text-sm animate-bounce-once">
      {message}
    </div>
  )
}
