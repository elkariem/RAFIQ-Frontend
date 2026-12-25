import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react'
import { resolveMediaUrl } from '@/lib/utils'

const blobCache = new Map<string, string>()

function needsBrowserWarningHeader(url: string) {
  try {
    const { hostname } = new URL(url)
    return /(^|\.)ngrok-free\.app$/i.test(hostname) || /(^|\.)ngrok-free\.dev$/i.test(hostname) || /(^|\.)ngrok\.io$/i.test(hostname) || /(^|\.)ngrok\.app$/i.test(hostname) || /(^|\.)trycloudflare\.com$/i.test(hostname)
  } catch {
    return false
  }
}

export function ResolvedImage({ src, onError, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const resolved = resolveMediaUrl(src)
  const useHeaderFetch = Boolean(resolved && needsBrowserWarningHeader(resolved))
  const onErrorRef = useRef(onError)
  onErrorRef.current = onError

  const [state, setState] = useState<{ blobSrc?: string; fallback: boolean }>(() => ({
    blobSrc: resolved && useHeaderFetch ? blobCache.get(resolved) : undefined,
    fallback: !useHeaderFetch,
  }))

  useEffect(() => {
    if (!resolved) {
      setState({ blobSrc: undefined, fallback: false })
      return
    }
    if (!useHeaderFetch) {
      setState({ blobSrc: undefined, fallback: true })
      return
    }
    const cached = blobCache.get(resolved)
    if (cached) {
      setState({ blobSrc: cached, fallback: false })
      return
    }

    let cancelled = false
    setState({ blobSrc: undefined, fallback: false })
    fetch(resolved, { headers: { 'ngrok-skip-browser-warning': 'true' } })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const contentType = res.headers.get('content-type') || ''
        if (contentType.includes('text/html')) throw new Error('TUNNEL_WARNING_PAGE')
        return res.blob()
      })
      .then((blob) => {
        if (cancelled) return
        const objectUrl = URL.createObjectURL(blob)
        blobCache.set(resolved, objectUrl)
        setState({ blobSrc: objectUrl, fallback: false })
      })
      .catch(() => {
        if (cancelled) return
        // CORS or network failure (e.g. local dev origin not allowlisted by API):
        // still try a plain <img> which works if the tunnel warning is bypassed.
        setState({ blobSrc: undefined, fallback: true })
      })

    return () => {
      cancelled = true
    }
  }, [resolved, useHeaderFetch])

  if (!resolved) return null

  const handleError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    onErrorRef.current?.(event)
  }

  if (state.blobSrc) return <img src={state.blobSrc} onError={handleError} {...props} />
  if (state.fallback) return <img src={resolved} onError={handleError} {...props} />
  return null
}
