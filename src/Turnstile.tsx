import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'

type Widget = {
  render(element: HTMLElement, options: Record<string, unknown>): string
  remove(id: string): void
  reset(id: string): void
}
let ready: Promise<Widget> | undefined
export const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY ||
  (import.meta.env.PROD ? '0x4AAAAAAHEDFjRE3fr3wFaM' : undefined)

function loadWidget() {
  ready ??= new Promise<Widget>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.onload = () => {
      const api = (window as Window & {turnstile?: Widget}).turnstile
      if (api) resolve(api)
      else reject(new Error('Verification unavailable'))
    }
    script.onerror = () => {
      script.remove()
      reject(new Error('Verification unavailable'))
    }
    document.head.append(script)
  }).catch(error => {
    ready = undefined
    throw error
  })
  return ready
}

export type TurnstileHandle = {reset(): void}

export function Turnstile({onToken, ref}: {onToken: (token: string) => void, ref: Ref<TurnstileHandle>}) {
  const mount = useRef<HTMLDivElement>(null)
  const widget = useRef<{api: Widget, id: string} | null>(null)
  const [failed, setFailed] = useState(false)
  useImperativeHandle(ref, () => ({
    reset() {
      if (widget.current) widget.current.api.reset(widget.current.id)
    }
  }), [])
  useEffect(() => {
    if (!turnstileSiteKey) return
    let disposed = false
    const fail = () => {
      if (disposed) return
      onToken('')
      setFailed(true)
    }
    loadWidget().then(api => {
      if (disposed || !mount.current) return
      const id = api.render(mount.current, {
        sitekey:turnstileSiteKey, action:'contact', appearance:'interaction-only',
        size:'flexible', 'response-field':false,
        callback:(token: string) => {
          if (disposed) return
          setFailed(false)
          onToken(token)
        },
        'expired-callback':() => { if (!disposed) onToken('') },
        'error-callback':fail,
      })
      widget.current = {api,id}
    }).catch(fail)
    return () => {
      disposed = true
      if (widget.current) widget.current.api.remove(widget.current.id)
      widget.current = null
    }
  }, [onToken])
  return <div><div ref={mount}/>{failed && <small role="status">Verification failed to load. Reload the page or email us directly.</small>}</div>
}
