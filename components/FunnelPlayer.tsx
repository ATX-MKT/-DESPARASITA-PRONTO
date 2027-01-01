'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronLeft, Pause, Play, Star, Volume2, X } from 'lucide-react'

export interface FunnelImage {
  src: string | null
  type?: string
  width?: number
  height?: number
}

export interface FunnelOptionItem {
  id: string
  label?: string
  value?: string
  score?: number
  destination?: string
  image?: FunnelImage
}

export interface FunnelQuoteItem {
  id: string
  text?: string
  name?: string
  activity?: string
  rate?: number | null
  image?: FunnelImage
  photo?: FunnelImage
}

export interface FunnelCarouselItem {
  id: string
  text?: string
  image?: FunnelImage
}

export interface FunnelArgumentItem {
  id: string
  text?: string
  image?: FunnelImage
}

export interface FunnelLayer {
  id: string
  title?: string
  type: string
  design?: Record<string, unknown> | unknown[]
  content?: Record<string, unknown>
}

export interface FunnelStep {
  id: string
  title?: string
  layers: FunnelLayer[]
  options?: {
    show_logo?: boolean
    show_progress?: boolean
    show_back?: boolean
  }
}

export interface FunnelData {
  id: number
  title: string
  steps: FunnelStep[]
  navigation: Record<string, string>
  design: {
    logo?: FunnelImage
    themeColor?: string
    contentColor?: string
    titleColor?: string
    backgroundColor?: string
  }
}

function cleanHtml(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, '')
    .replace(/javascript:/gi, '')
}

function appendCurrentQueryParams(url: string): string {
  if (typeof window === 'undefined') return url
  try {
    const current = new URLSearchParams(window.location.search)
    if (!current.toString()) return url
    const target = new URL(url)
    current.forEach((value, key) => {
      if (!target.searchParams.has(key)) {
        target.searchParams.set(key, value)
      }
    })
    return target.toString()
  } catch {
    return url
  }
}

function getYoutubeSrc(videoHtml: unknown): string | null {
  if (typeof videoHtml !== 'string') return null
  const match = videoHtml.match(/src="([^"]+)"/i) || videoHtml.match(/src='([^']+)'/i)
  if (!match) return null
  try {
    const parsed = new URL(match[1])
    if (!/^https?:$/i.test(parsed.protocol)) return null
    return parsed.toString()
  } catch {
    return null
  }
}

function VturbPlayer({
  playerId,
  scriptUrl,
  paddingTop = '177.3399014778325%',
}: {
  playerId: string
  scriptUrl: string
  paddingTop?: string
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const elementId = `vid-${playerId}`
    container.innerHTML = ''

    const playerEl = document.createElement('vturb-smartplayer')
    playerEl.id = elementId
    playerEl.style.display = 'block'
    playerEl.style.margin = '0 auto'
    playerEl.style.width = '100%'
    playerEl.style.maxWidth = '400px'

    const placeholder = document.createElement('div')
    placeholder.className = 'vturb-player-placeholder'
    placeholder.style.position = 'relative'
    placeholder.style.width = '100%'
    placeholder.style.padding = `${paddingTop} 0 0`
    placeholder.style.zIndex = '0'
    placeholder.style.backgroundColor = 'black'
    playerEl.appendChild(placeholder)
    container.appendChild(playerEl)

    const scriptSelector = `script[data-vturb-id="${playerId}"]`
    const existing = document.head.querySelector(scriptSelector)
    if (existing) existing.remove()

    const script = document.createElement('script')
    script.src = scriptUrl
    script.async = true
    script.setAttribute('data-vturb-id', playerId)
    document.head.appendChild(script)

    return () => {
      container.innerHTML = ''
    }
  }, [playerId, scriptUrl, paddingTop])

  return (
    <div
      ref={containerRef}
      className="mx-auto w-full max-w-[400px] overflow-hidden rounded-2xl bg-black shadow-sm"
    />
  )
}

function RichText({ html, className = '' }: { html: unknown; className?: string }) {
  const safe = cleanHtml(html)
  if (!safe) return null
  return (
    <div
      className={`funnel-rich ${className}`}
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  )
}

function WhatsAppAudio({
  audioSrc,
  avatarSrc,
}: {
  audioSrc?: string | null
  avatarSrc?: string | null
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  const togglePlay = () => {
    const el = audioRef.current
    if (!el) return
    if (playing) {
      el.pause()
      setPlaying(false)
    } else {
      el.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    }
  }

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00'
    const m = Math.floor(sec / 60)
    const s = Math.floor(sec % 60)
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <div className="w-full rounded-2xl border border-gray-200 bg-[#f0f2f5] p-3.5 shadow-sm">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pausar áudio' : 'Reproduzir áudio'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white transition hover:bg-[#15803d] cursor-pointer"
        >
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-0.5" />}
        </button>

        <div className="flex-1 min-w-0">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={(e) => {
              const val = Number(e.target.value)
              if (audioRef.current) audioRef.current.currentTime = val
              setCurrentTime(val)
            }}
            className="w-full accent-[#16a34a] cursor-pointer"
          />
          <div className="mt-0.5 flex items-center justify-between text-[11px] font-medium text-gray-500">
            <span>{formatTime(currentTime)}</span>
            <span className="inline-flex items-center gap-1">
              <Volume2 className="h-3 w-3 text-[#16a34a]" />
              {duration > 0 ? formatTime(duration) : `${Math.round(progress)}%`}
            </span>
          </div>
        </div>

        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt="Especialista"
            className="h-12 w-12 shrink-0 rounded-full object-cover border-2 border-white shadow-sm"
          />
        ) : null}
      </div>

      {audioSrc ? (
        <audio
          ref={audioRef}
          src={audioSrc}
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => {
            setPlaying(false)
            setCurrentTime(0)
          }}
        />
      ) : null}
    </div>
  )
}

function ImageCarousel({ items }: { items: FunnelCarouselItem[] }) {
  const [previewSrc, setPreviewSrc] = useState<string | null>(null)
  if (!items.length) return null

  return (
    <div className="w-full">
      <div className="funnel-marquee relative overflow-hidden rounded-2xl bg-gray-50/70 py-3">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-white to-transparent" />

        <div className="funnel-marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 gap-3 pr-3" aria-hidden={dup === 1}>
              {items.map((item, i) => {
                const src = item?.image?.src
                if (!src) return null
                const labelIndex = i + 1
                return (
                  <button
                    key={`${item.id || 'slide'}-${dup}-${i}`}
                    type="button"
                    onClick={() => setPreviewSrc(src)}
                    aria-label={`Ampliar depoimento ${labelIndex}`}
                    className="flex h-[380px] w-[240px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-white p-1.5 shadow-sm transition hover:border-[#16a34a]/70 hover:shadow-md cursor-pointer"
                  >
                    <img
                      src={src}
                      alt={`Depoimento ${labelIndex}`}
                      loading="lazy"
                      className="h-full w-full rounded-xl object-contain"
                    />
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {previewSrc ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreviewSrc(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setPreviewSrc(null)}
            aria-label="Fechar"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-gray-900 shadow-lg hover:bg-gray-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={previewSrc}
            alt="Depoimento ampliado"
            className="max-h-[88vh] w-auto max-w-full rounded-2xl bg-white object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}
    </div>
  )
}

function LoadingStep({
  description,
  seconds,
  onComplete,
}: {
  description?: string
  seconds: number
  onComplete: () => void
}) {
  const [percent, setPercent] = useState(0)
  const doneRef = useRef(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    doneRef.current = false
    setPercent(0)
    const totalMs = Math.max(1200, seconds * 1000)
    const started = Date.now()
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - started
      const next = Math.min(100, Math.round((elapsed / totalMs) * 100))
      setPercent(next)
      if (next >= 100 && !doneRef.current) {
        doneRef.current = true
        window.clearInterval(timer)
        window.setTimeout(() => onCompleteRef.current(), 200)
      }
    }, 60)
    return () => window.clearInterval(timer)
  }, [seconds])

  return (
    <div className="w-full py-6">
      <div className="mb-2 flex items-center justify-between text-sm font-semibold text-gray-700">
        <span>Carregando...</span>
        <span className="text-[#16a34a]">{percent}%</span>
      </div>
      <div className="h-3.5 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full rounded-full bg-[#16a34a] transition-[width] duration-75"
          style={{ width: `${percent}%` }}
        />
      </div>
      {description ? <RichText html={description} className="mt-4" /> : null}
    </div>
  )
}

function spacerPx(clearVal: unknown): number {
  if (typeof clearVal !== 'string') return 16
  const remMatch = clearVal.match(/h-\[([\d.]+)rem\]/)
  if (remMatch) return Math.min(48, Math.round(parseFloat(remMatch[1]) * 16))
  const pxMatch = clearVal.match(/h-\[([\d.]+)px\]/)
  if (pxMatch) return Math.min(48, Math.round(parseFloat(pxMatch[1])))
  return 16
}

export default function FunnelPlayer({ funnel }: { funnel: FunnelData }) {
  const stepMap = useMemo(() => {
    const map = new Map<string, number>()
    funnel.steps.forEach((s, idx) => map.set(s.id, idx))
    return map
  }, [funnel.steps])

  const [history, setHistory] = useState<string[]>([funnel.steps[0]?.id ?? ''])
  const [selected, setSelected] = useState<Record<string, string[]>>({})

  const currentStepId = history[history.length - 1]
  const currentIndex = stepMap.get(currentStepId) ?? 0
  const currentStep = funnel.steps[currentIndex] ?? funnel.steps[0]

  useEffect(() => {
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      try {
        window.scrollTo(0, 0)
      } catch {
        // ignore scroll errors in restricted frames
      }
    }

    try {
      if (typeof window === 'undefined' || typeof window.Image !== 'function') return
      const nextIds = new Set<string>()
      const addTarget = (dest?: string, itemId?: string) => {
        if (dest && stepMap.has(dest)) nextIds.add(dest)
        else if (dest === 'next') {
          const s = funnel.steps[currentIndex + 1]
          if (s) nextIds.add(s.id)
        } else if (itemId && funnel.navigation[itemId]) {
          const t = funnel.navigation[itemId]
          if (stepMap.has(t)) nextIds.add(t)
          else if (t === 'next' && funnel.steps[currentIndex + 1]) {
            nextIds.add(funnel.steps[currentIndex + 1].id)
          }
        }
      }

      for (const l of currentStep.layers) {
        const c = (l.content ?? {}) as Record<string, unknown>
        if (l.type === 'button') addTarget(c.destination as string | undefined, c.id as string | undefined)
        if (l.type === 'loading') addTarget(c.destination as string | undefined, c.id as string | undefined)
        if (l.type === 'options' && Array.isArray(c.options)) {
          for (const opt of c.options as FunnelOptionItem[]) {
            addTarget(opt.destination, opt.id)
          }
        }
      }
      if (funnel.steps[currentIndex + 1]) nextIds.add(funnel.steps[currentIndex + 1].id)

      const urls = new Set<string>()
      nextIds.forEach((id) => {
        const idx = stepMap.get(id)
        if (idx === undefined) return
        const s = funnel.steps[idx]
        for (const l of s.layers) {
          const c = (l.content ?? {}) as Record<string, unknown>
          if (l.type === 'image') {
            const src = (c.image as FunnelImage | undefined)?.src
            if (src) urls.add(src)
          }
        }
      })

      urls.forEach((src) => {
        const img = new window.Image()
        img.decoding = 'async'
        img.src = src
      })
    } catch {
      // ignore preload errors in restricted browsers
    }
  }, [currentStepId, currentIndex, currentStep.layers, funnel.navigation, funnel.steps, stepMap])

  const goToStep = (dest?: string, itemId?: string) => {
    setHistory((prev) => {
      const activeId = prev[prev.length - 1]
      const activeIdx = stepMap.get(activeId) ?? 0
      let nextId: string | null = null

      if (dest && stepMap.has(dest)) {
        nextId = dest
      } else if (dest === 'next') {
        nextId = funnel.steps[activeIdx + 1]?.id ?? null
      } else if (itemId && funnel.navigation[itemId]) {
        const navTarget = funnel.navigation[itemId]
        if (stepMap.has(navTarget)) {
          nextId = navTarget
        } else if (navTarget === 'next') {
          nextId = funnel.steps[activeIdx + 1]?.id ?? null
        }
      } else {
        nextId = funnel.steps[activeIdx + 1]?.id ?? null
      }

      if (!nextId || activeId === nextId) return prev
      return [...prev, nextId]
    })
  }

  const goBack = () => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev))
  }

  const handleCheckout = (rawUrl: string) => {
    const finalUrl = appendCurrentQueryParams(rawUrl)
    try {
      const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq
      if (typeof fbq === 'function') {
        fbq('track', 'InitiateCheckout')
      }
    } catch {
      // ignore pixel errors
    }
    window.location.href = finalUrl
  }

  const checkoutUrl = useMemo(() => {
    for (const l of currentStep.layers) {
      if (l.type === 'button' && l.content?.type === 'redirect' && typeof l.content.destination === 'string') {
        return l.content.destination
      }
    }
    return 'https://pay.clickpayon.com/8346ae74-e9df-492b-9487-12ba6e9f1bdb'
  }, [currentStep.layers])

  const progressPercent = Math.min(100, Math.round(((currentIndex % 27) / 26) * 100))
  const showLogo = currentStep.options?.show_logo !== false && Boolean(funnel.design.logo?.src)
  const showBack = currentStep.options?.show_back !== false && history.length > 1
  const showProgress = currentStep.options?.show_progress !== false && currentIndex > 0

  return (
    <div className="min-h-screen w-full bg-white text-[#030712]">
      <div className="mx-auto w-full max-w-[28rem] px-4 py-5 pb-14">
        {(showLogo || showBack || showProgress) ? (
          <header className="mb-5">
            <div className="relative flex min-h-[44px] items-center justify-center">
              {showBack ? (
                <button
                  type="button"
                  onClick={goBack}
                  aria-label="Voltar"
                  className="absolute left-0 flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-sm hover:bg-gray-50 cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              ) : null}
              {showLogo && funnel.design.logo?.src ? (
                <img
                  src={funnel.design.logo.src}
                  alt={funnel.title}
                  className="h-14 w-auto object-contain"
                />
              ) : null}
            </div>
            {showProgress ? (
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#16a34a] transition-all duration-300"
                  style={{ width: `${Math.max(6, progressPercent)}%` }}
                />
              </div>
            ) : null}
          </header>
        ) : null}

        <div key={currentStep.id} className="funnel-step-enter flex flex-col gap-2">
          {currentStep.layers.map((layer) => {
            const c = (layer.content ?? {}) as Record<string, unknown>
            const d = (Array.isArray(layer.design) ? {} : (layer.design ?? {})) as Record<string, unknown>

            if (layer.type === 'text') {
              return <RichText key={layer.id} html={c.text} />
            }

            if (layer.type === 'clear') {
              return <div key={layer.id} style={{ height: `${spacerPx(c.clear)}px` }} aria-hidden="true" />
            }

            if (layer.type === 'image') {
              const img = c.image as FunnelImage | undefined
              if (!img?.src) return null
              return (
                <div key={layer.id} className="w-full overflow-hidden rounded-2xl">
                  <img
                    src={img.src}
                    alt=""
                    width={img.width}
                    height={img.height}
                    className="mx-auto block w-full h-auto rounded-2xl object-cover"
                  />
                </div>
              )
            }

            if (layer.type === 'button') {
              const label = typeof c.label === 'string' ? c.label : 'Continuar'
              const isRedirect = c.type === 'redirect' && typeof c.destination === 'string'
              const pulse = Boolean(d.pulse || c.pulse)

              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => {
                    if (isRedirect) {
                      handleCheckout(c.destination as string)
                    } else {
                      goToStep(c.destination as string | undefined, c.id as string | undefined)
                    }
                  }}
                  className={`w-full min-h-[56px] rounded-2xl bg-[#16a34a] px-5 py-3.5 text-center text-[15px] font-extrabold tracking-wide text-white shadow-md transition hover:bg-[#15803d] active:scale-[0.99] cursor-pointer ${
                    pulse ? 'funnel-btn-pulse' : ''
                  }`}
                >
                  {label}
                </button>
              )
            }

            if (layer.type === 'options') {
              const options = (Array.isArray(c.options) ? c.options : []) as FunnelOptionItem[]
              const multiple = Boolean(c.multiple)
              const isGrid2 = d.grid === 'grid-cols-2'
              const hideIcon = d.icon === 'none'
              const isStaticChecklist = hideIcon && c.required === false
              const chosenIds = selected[layer.id] ?? []

              const onPick = (opt: FunnelOptionItem) => {
                if (isStaticChecklist) return
                if (multiple) {
                  setSelected((prev) => {
                    const curr = prev[layer.id] ?? []
                    const next = curr.includes(opt.id)
                      ? curr.filter((x) => x !== opt.id)
                      : [...curr, opt.id]
                    return { ...prev, [layer.id]: next }
                  })
                } else {
                  setSelected((prev) => ({ ...prev, [layer.id]: [opt.id] }))
                  goToStep(opt.destination, opt.id)
                }
              }

              if (isStaticChecklist) {
                return (
                  <div key={layer.id} className="w-full space-y-2.5">
                    {c.introduction ? <RichText html={c.introduction} /> : null}
                    <div className="grid grid-cols-1 gap-2.5">
                      {options.map((opt) => (
                        <div
                          key={opt.id}
                          className="flex w-full items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-left shadow-sm"
                        >
                          <div className="min-w-0 flex-1 break-words leading-snug">
                            <RichText
                              html={opt.label}
                              className="[&_p]:text-[#030712] [&_p]:font-semibold [&_p]:text-[15px] [&_p]:leading-snug"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              }

              return (
                <div key={layer.id} className="w-full space-y-3">
                  {c.introduction ? <RichText html={c.introduction} /> : null}
                  <div className={`grid gap-3 ${isGrid2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {options.map((opt) => {
                      const active = chosenIds.includes(opt.id)
                      const hasImg = Boolean(opt.image?.src)
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onPick(opt)}
                          className={`group relative flex w-full overflow-hidden rounded-2xl border-2 text-left transition cursor-pointer ${
                            isGrid2 ? 'flex-col items-center p-2.5' : 'items-center gap-3 p-3.5'
                          } ${
                            active
                              ? 'border-[#16a34a] bg-green-50 shadow-sm'
                              : 'border-gray-200 bg-white hover:border-[#16a34a]/70 shadow-sm'
                          }`}
                        >
                          {hasImg ? (
                            opt.image?.type === 'emoji' ? (
                              <div
                                className={`flex shrink-0 items-center justify-center rounded-xl bg-gray-50 ${
                                  isGrid2 ? 'w-full aspect-square mb-2 text-5xl' : 'h-12 w-12 text-3xl'
                                }`}
                                aria-hidden="true"
                              >
                                <span className="leading-none select-none">{opt.image.src}</span>
                              </div>
                            ) : (
                              <div
                                className={`shrink-0 overflow-hidden rounded-xl bg-white ${
                                  isGrid2 ? 'w-full aspect-[4/3] mb-2' : 'h-12 w-12'
                                }`}
                              >
                                <img
                                  src={opt.image?.src ?? ''}
                                  alt=""
                                  className="h-full w-full object-contain"
                                />
                              </div>
                            )
                          ) : null}
                          <div className={`flex-1 min-w-0 break-words ${isGrid2 ? 'text-center font-bold' : ''}`}>
                            <RichText html={opt.label} className="[&_p]:text-[#030712] [&_p]:font-semibold [&_p]:text-[15px] [&_p]:leading-snug" />
                          </div>
                          {!isGrid2 && !hideIcon ? (
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                                active
                                  ? 'border-[#16a34a] bg-[#16a34a] text-white'
                                  : 'border-gray-300 text-transparent group-hover:border-[#16a34a]/60'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            </span>
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            }

            if (layer.type === 'notification') {
              return (
                <div
                  key={layer.id}
                  className="w-full rounded-2xl border border-green-300 bg-green-50 p-4 text-[#030712] shadow-sm"
                >
                  <RichText html={c.title} className="[&_p]:text-[#030712] [&_p]:font-bold" />
                  <RichText html={c.text} className="mt-1 [&_p]:text-gray-700 [&_p]:text-sm" />
                </div>
              )
            }

            if (layer.type === 'audio') {
              const audio = c.audio as { src?: string } | undefined
              const avatar = c.image as FunnelImage | undefined
              return <WhatsAppAudio key={layer.id} audioSrc={audio?.src} avatarSrc={avatar?.src} />
            }

            if (layer.type === 'video') {
              if (
                typeof c.vturbPlayerId === 'string' &&
                typeof c.vturbScriptUrl === 'string'
              ) {
                return (
                  <VturbPlayer
                    key={layer.id}
                    playerId={c.vturbPlayerId}
                    scriptUrl={c.vturbScriptUrl}
                    paddingTop={
                      typeof c.vturbPaddingTop === 'string'
                        ? c.vturbPaddingTop
                        : undefined
                    }
                  />
                )
              }
              const src = getYoutubeSrc(c.video)
              if (!src) return null
              return (
                <div key={layer.id} className="w-full overflow-hidden rounded-2xl border border-gray-200 bg-black shadow-sm">
                  <div className="relative aspect-[9/16] w-full max-h-[520px] mx-auto">
                    <iframe
                      src={src}
                      title="Depoimento em vídeo"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                </div>
              )
            }

            if (layer.type === 'quotes') {
              const quotes = (Array.isArray(c.quotes) ? c.quotes : []) as FunnelQuoteItem[]
              return (
                <div key={layer.id} className="w-full space-y-3">
                  {quotes.map((q) => {
                    const starCount =
                      typeof q.rate === 'number' && q.rate > 0
                        ? Math.min(5, Math.round(q.rate))
                        : 0
                    return (
                      <article
                        key={q.id}
                        className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                      >
                        {q.photo?.src ? (
                          <div className="w-full overflow-hidden bg-gray-100">
                            <img
                              src={q.photo.src}
                              alt={q.name ?? 'Foto do cliente'}
                              loading="lazy"
                              className="block h-auto w-full object-cover"
                            />
                          </div>
                        ) : null}
                        <div className="p-4">
                          {(q.image?.src || q.name || q.activity) ? (
                            <div className="mb-2 flex items-center gap-3">
                              {q.image?.src ? (
                                <img
                                  src={q.image.src}
                                  alt={q.name ?? ''}
                                  loading="lazy"
                                  className="h-12 w-12 shrink-0 rounded-full border border-gray-200 object-cover object-top"
                                />
                              ) : null}
                              <div className="min-w-0">
                                {q.name ? (
                                  <div className="text-sm font-bold text-[#030712]">{q.name}</div>
                                ) : null}
                                {q.activity ? (
                                  <div className="text-xs text-gray-500">{q.activity}</div>
                                ) : null}
                              </div>
                            </div>
                          ) : null}
                          {starCount > 0 ? (
                            <div
                              className="mb-2 flex items-center gap-0.5 text-amber-400"
                              aria-label={`${starCount} de 5 estrelas`}
                            >
                              {Array.from({ length: starCount }).map((_, idx) => (
                                <Star
                                  key={idx}
                                  className="h-4 w-4 fill-amber-400 text-amber-400"
                                />
                              ))}
                            </div>
                          ) : null}
                          <p className="text-sm leading-relaxed text-gray-700">{q.text}</p>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )
            }

            if (layer.type === 'carousel') {
              const items = (Array.isArray(c.items) ? c.items : []) as FunnelCarouselItem[]
              return <ImageCarousel key={layer.id} items={items} />
            }

            if (layer.type === 'loading') {
              const seconds = Number(c.seconds) || 3
              return (
                <LoadingStep
                  key={layer.id}
                  description={typeof c.description === 'string' ? c.description : undefined}
                  seconds={seconds}
                  onComplete={() => goToStep(c.destination as string | undefined, c.id as string | undefined)}
                />
              )
            }

            if (layer.type === 'metric') {
              const percent = Math.max(0, Math.min(100, Number(c.percent) || 0))
              const rawColor = typeof d.color === 'string' ? d.color : 'theme'
              const colorClass =
                rawColor === 'bg-red-500'
                  ? 'bg-red-500'
                  : rawColor === 'bg-green-500' || rawColor === 'theme'
                    ? 'bg-[#16a34a]'
                    : 'bg-[#16a34a]'
              return (
                <div
                  key={layer.id}
                  className="w-full rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm"
                >
                  <div className="mb-2 flex items-center justify-between gap-2 text-sm font-bold text-[#030712]">
                    <span>{typeof c.title === 'string' ? c.title : ''}</span>
                    <span className="shrink-0 font-extrabold">{percent}%</span>
                  </div>
                  <div className="relative h-3 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              )
            }

            if (layer.type === 'arguments') {
              const args = (Array.isArray(c.arguments) ? c.arguments : []) as FunnelArgumentItem[]
              const isCols2 = c.cols === 'grid-cols-2'
              return (
                <div
                  key={layer.id}
                  className={`grid gap-3 ${isCols2 ? 'grid-cols-2' : 'grid-cols-1'}`}
                >
                  {args.map((arg) => (
                    <div
                      key={arg.id}
                      className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-2 shadow-sm"
                    >
                      {arg.image?.src ? (
                        <img
                          src={arg.image.src}
                          alt=""
                          className="w-full h-auto rounded-xl object-cover"
                        />
                      ) : null}
                      {arg.text ? <RichText html={arg.text} className="mt-2" /> : null}
                    </div>
                  ))}
                </div>
              )
            }

            if (layer.type === 'price') {
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => handleCheckout(checkoutUrl)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#16a34a] bg-green-50 p-4 text-left shadow-sm transition hover:bg-green-100 cursor-pointer"
                >
                  <div className="min-w-0">
                    <RichText html={c.title} className="[&_p]:text-[#030712] [&_p]:text-sm [&_p]:leading-tight" />
                  </div>
                  <div className="shrink-0 text-right">
                    {c.before ? (
                      <div className="text-xs font-medium text-gray-600">{String(c.before)}</div>
                    ) : null}
                    <div className="text-2xl font-black text-[#16a34a]">
                      {typeof c.value === 'string' ? c.value : ''}
                    </div>
                    {c.after ? (
                      <div className="text-xs font-medium text-gray-600">{String(c.after)}</div>
                    ) : null}
                  </div>
                </button>
              )
            }

            return null
          })}
        </div>
      </div>
    </div>
  )
}
