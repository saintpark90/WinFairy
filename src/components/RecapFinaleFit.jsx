import { useEffect, useRef } from 'react'

export default function RecapFinaleFit({ children }) {
  const wrapRef = useRef(null)
  const innerRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const inner = innerRef.current
    if (!wrap || !inner) return undefined

    const fit = () => {
      const availW = wrap.clientWidth
      const availH = wrap.clientHeight
      const width = inner.offsetWidth
      const height = inner.offsetHeight
      if (!availW || !availH || !width || !height) return
      const next = Math.min(availW / width, availH / height)
      const scale = Math.max(0.42, Math.min(next, 1.4))
      inner.style.transform = `scale(${scale})`
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(wrap)
    observer.observe(inner)
    window.addEventListener('resize', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [])

  return (
    <div className="recap-finale-fit" ref={wrapRef}>
      <div className="recap-finale-fit-inner" ref={innerRef}>
        {children}
      </div>
    </div>
  )
}
