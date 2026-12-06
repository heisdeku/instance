import {useEffect, useRef, useState} from 'react'

export function useTimedNotice(ms = 2500): [string | null, (message: string) => void] {
  const [notice, setNotice] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const show = (message: string) => {
    clearTimeout(timer.current)
    setNotice(message)
    timer.current = setTimeout(() => setNotice(null), ms)
  }
  return [notice, show]
}
