import { useEffect, useMemo, useState } from 'react'
import {
  ArrowsClockwise,
  CalendarBlank,
  ChartBar,
  ChatCircleText,
  CheckCircle,
  Clock,
  GlobeHemisphereWest,
  Heart,
  InstagramLogo,
  LinkedinLogo,
  PaperPlaneTilt,
  PencilSimple,
  Plus,
  ShareNetwork,
  Chats,
  TiktokLogo,
  Trash,
  TrendUp,
  TwitterLogo,
  Users,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'
import {
  DAILY_ENGAGEMENT,
  HEATMAP,
  HEAT_SLOTS,
  MENTIONS,
  PLATFORMS,
  PLATFORM_LIMITS,
  PUBLISHED_POSTS,
  SCHEDULED_POSTS,
  type HeatLevel,
  type PlatformId,
  type PublishedPost,
  type ScheduledPost,
} from './data/social'

const LANG_KEY = 'social-media-lang'
const QUEUE_KEY = 'social-media-queue'
const PUBLISHED_KEY = 'social-media-published'
const REPLIES_KEY = 'social-media-replies'
const HEAT_KEY = 'social-media-heatmap'

const PLATFORM_ICON: Record<PlatformId, typeof InstagramLogo> = {
  instagram: InstagramLogo,
  x: TwitterLogo,
  linkedin: LinkedinLogo,
  tiktok: TiktokLogo,
}

const PLATFORM_COLOR: Record<PlatformId, string> = {
  instagram: 'bg-pink-100 text-pink-700',
  x: 'bg-slate-800 text-white',
  linkedin: 'bg-sky-100 text-sky-700',
  tiktok: 'bg-violet-100 text-violet-700',
}

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

function loadQueue(): ScheduledPost[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY)
    if (!raw) return SCHEDULED_POSTS
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return SCHEDULED_POSTS
    return parsed.filter(
      (p): p is ScheduledPost =>
        !!p && typeof p === 'object' &&
        typeof (p as ScheduledPost).id === 'string' &&
        typeof (p as ScheduledPost).text === 'string' &&
        Array.isArray((p as ScheduledPost).platforms),
    )
  } catch {
    return SCHEDULED_POSTS
  }
}

function loadPublished(): PublishedPost[] {
  try {
    const raw = localStorage.getItem(PUBLISHED_KEY)
    if (!raw) return PUBLISHED_POSTS
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return PUBLISHED_POSTS
    return parsed.filter(
      (p): p is PublishedPost =>
        !!p && typeof p === 'object' &&
        typeof (p as PublishedPost).id === 'string' &&
        typeof (p as PublishedPost).text === 'string',
    )
  } catch {
    return PUBLISHED_POSTS
  }
}

function loadReplies(): Record<string, string> {
  try {
    const raw = localStorage.getItem(REPLIES_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const out: Record<string, string> = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string') out[k] = v
    }
    return out
  } catch {
    return {}
  }
}

function loadHeat(): { day: number; time: string } | null {
  try {
    const raw = localStorage.getItem(HEAT_KEY)
    if (!raw) return { day: 1, time: '18:00' }
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return { day: 1, time: '18:00' }
    const { day, time } = parsed as { day: unknown; time: unknown }
    if (typeof day === 'number' && day >= 0 && day <= 6 && typeof time === 'string' && HEAT_SLOTS.includes(time)) {
      return { day, time }
    }
    return { day: 1, time: '18:00' }
  } catch {
    return { day: 1, time: '18:00' }
  }
}

const HEAT_STYLE: Record<HeatLevel, string> = {
  low: 'bg-sky-100 text-sky-800 hover:bg-sky-200',
  medium: 'bg-sky-300 text-sky-950 hover:bg-sky-400',
  high: 'bg-violet-600 text-white hover:bg-violet-700',
}

function sparkPoints(values: number[]): string {
  const max = Math.max(...values)
  const min = Math.min(...values)
  const span = max - min || 1
  return values
    .map((v, i) => `${(i * 100) / (values.length - 1)},${34 - ((v - min) / span) * 28}`)
    .join(' ')
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)

  const [queue, setQueue] = useState<ScheduledPost[]>(loadQueue)
  const [published, setPublished] = useState<PublishedPost[]>(loadPublished)
  const [replies, setReplies] = useState<Record<string, string>>(loadReplies)
  const [heatSel, setHeatSel] = useState<{ day: number; time: string } | null>(loadHeat)
  const [range, setRange] = useState<7 | 30>(7)

  // Composer state
  const [compPlatforms, setCompPlatforms] = useState<PlatformId[]>(['instagram'])
  const [compText, setCompText] = useState('')
  const [compDate, setCompDate] = useState('2026-11-28')
  const [compTime, setCompTime] = useState('09:00')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [compError, setCompError] = useState('')
  const [compNotice, setCompNotice] = useState('')

  // Mentions state
  const [mentionPlatform, setMentionPlatform] = useState<'all' | PlatformId>('all')
  const [mentionFilter, setMentionFilter] = useState<'all' | 'replied' | 'unreplied'>('all')
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue))
    } catch {
      // storage unavailable
    }
  }, [queue])

  useEffect(() => {
    try {
      localStorage.setItem(PUBLISHED_KEY, JSON.stringify(published))
    } catch {
      // storage unavailable
    }
  }, [published])

  useEffect(() => {
    try {
      localStorage.setItem(REPLIES_KEY, JSON.stringify(replies))
    } catch {
      // storage unavailable
    }
  }, [replies])

  useEffect(() => {
    try {
      if (heatSel) localStorage.setItem(HEAT_KEY, JSON.stringify(heatSel))
    } catch {
      // storage unavailable
    }
  }, [heatSel])

  const nf = useMemo(
    () => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US'),
    [lang],
  )

  // ---- Live-computed figures ----
  const totalFollowers = useMemo(() => PLATFORMS.reduce((s, p) => s + p.followers, 0), [])
  const totalGrowth = useMemo(() => PLATFORMS.reduce((s, p) => s + p.growth, 0), [])
  const avgEngagement = useMemo(
    () => PLATFORMS.reduce((s, p) => s + p.engagement, 0) / PLATFORMS.length,
    [],
  )
  const publishedThisWeek = published.length

  // Engagement chart: genuinely aggregated from DAILY_ENGAGEMENT
  const chartDays = useMemo(() => {
    const slice = range === 7 ? DAILY_ENGAGEMENT.slice(-7) : DAILY_ENGAGEMENT
    return slice.map((d) => ({
      label: d.date.slice(5).replace('-', '/'),
      total: d.likes + d.comments + d.shares,
      likes: d.likes,
      comments: d.comments,
      shares: d.shares,
    }))
  }, [range])
  const chartMax = Math.max(...chartDays.map((d) => d.total), 1)
  const chartTotal = chartDays.reduce((s, d) => s + d.total, 0)
  const chartLikes = chartDays.reduce((s, d) => s + d.likes, 0)
  const chartComments = chartDays.reduce((s, d) => s + d.comments, 0)
  const chartShares = chartDays.reduce((s, d) => s + d.shares, 0)

  const selectedHeat = heatSel
    ? HEATMAP.find((c) => c.day === heatSel.day && c.time === heatSel.time) ?? null
    : null

  const filteredMentions = MENTIONS.filter((m) => {
    if (mentionPlatform !== 'all' && m.platform !== mentionPlatform) return false
    if (mentionFilter === 'replied' && !replies[m.id]) return false
    if (mentionFilter === 'unreplied' && replies[m.id]) return false
    return true
  })
  const repliedCount = Object.keys(replies).length

  // ---- Actions ----
  const publishNow = (id: string) => {
    const post = queue.find((p) => p.id === id)
    if (!post) return
    setQueue((prev) => prev.filter((p) => p.id !== id))
    setPublished((prev) => [
      {
        id: `PUB-${Date.now().toString(36).toUpperCase()}`,
        platforms: post.platforms,
        text: post.text,
        date: '2026-11-27',
        time: post.time,
        likes: 0,
        comments: 0,
        shares: 0,
      },
      ...prev,
    ])
  }

  const deletePost = (id: string) => {
    setQueue((prev) => prev.filter((p) => p.id !== id))
    if (editingId === id) {
      setEditingId(null)
      setCompText('')
      setCompPlatforms(['instagram'])
    }
  }

  const editPost = (post: ScheduledPost) => {
    setEditingId(post.id)
    setCompText(post.text)
    setCompPlatforms(post.platforms)
    setCompDate(post.date)
    setCompTime(post.time)
    setCompError('')
    setCompNotice('')
    document.getElementById('composer')?.scrollIntoView({ behavior: 'smooth' })
  }

  const minLimit =
    compPlatforms.length > 0
      ? Math.min(...compPlatforms.map((p) => PLATFORM_LIMITS[p]))
      : 2200
  const overLimit = compText.length > minLimit

  const submitComposer = () => {
    if (compText.trim().length === 0) {
      setCompError(t('composer.emptyText'))
      return
    }
    if (compPlatforms.length === 0) {
      setCompError(t('composer.noPlatform'))
      return
    }
    if (overLimit) {
      setCompError(t('composer.overLimit'))
      return
    }
    setCompError('')
    if (editingId) {
      setQueue((prev) =>
        prev.map((p) =>
          p.id === editingId
            ? { ...p, text: compText.trim(), platforms: compPlatforms, date: compDate, time: compTime }
            : p,
        ),
      )
      setEditingId(null)
    } else {
      const id = `PST-${String(queue.length + published.length + 9).padStart(2, '0')}-${Date.now().toString(36).toUpperCase()}`
      setQueue((prev) => [
        ...prev,
        { id, platforms: compPlatforms, text: compText.trim(), date: compDate, time: compTime },
      ])
    }
    setCompText('')
    setCompPlatforms(['instagram'])
    setCompDate('2026-11-28')
    setCompTime('09:00')
    setCompNotice(t('composer.added'))
    window.setTimeout(() => setCompNotice(''), 4000)
  }

  const sendReply = (mentionId: string) => {
    const draft = (drafts[mentionId] ?? '').trim()
    if (!draft) return
    setReplies((prev) => ({ ...prev, [mentionId]: draft }))
    setDrafts((prev) => ({ ...prev, [mentionId]: '' }))
  }

  const resetDemo = () => {
    setQueue(SCHEDULED_POSTS)
    setPublished(PUBLISHED_POSTS)
    setReplies({})
    setHeatSel({ day: 1, time: '18:00' })
    setEditingId(null)
    setCompText('')
    setCompPlatforms(['instagram'])
    setRange(7)
    setMentionPlatform('all')
    setMentionFilter('all')
    try {
      localStorage.removeItem(QUEUE_KEY)
      localStorage.removeItem(PUBLISHED_KEY)
      localStorage.removeItem(REPLIES_KEY)
      localStorage.removeItem(HEAT_KEY)
    } catch {
      // storage unavailable
    }
  }

  const togglePlatform = (id: PlatformId) => {
    setCompPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    )
  }

  return (
    <div className="min-h-screen bg-sky-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-violet-600 text-white shadow-sm">
              <PaperPlaneTilt size={26} weight="fill" />
            </span>
            <div>
              <p className="text-2xl font-extrabold tracking-tight">{t('app.name')}</p>
              <p className="text-xs font-semibold text-slate-500">{t('app.tagline')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
            >
              <GlobeHemisphereWest size={18} />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <button
              type="button"
              onClick={resetDemo}
              className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
            >
              <ArrowsClockwise size={18} />
              {t('actions.reset')}
            </button>
          </div>
        </header>

        <div className="mt-6">
          <p className="text-sm font-semibold text-sky-700">{t('header.greeting')}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{t('header.title')}</h1>
          <p className="mt-1 text-sm text-slate-500">{t('header.subtitle')}</p>
        </div>

        {/* Stats row */}
        <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl bg-gradient-to-br from-sky-600 to-violet-600 p-5 text-white shadow-sm">
            <div className="flex items-center gap-2 text-sky-100">
              <Users size={18} />
              <p className="text-sm font-semibold">{t('stats.followers')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">{nf.format(totalFollowers)}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-sky-100">
              <TrendUp size={14} />+{nf.format(totalGrowth)} {t('accounts.growth')}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2 text-slate-500">
              <CalendarBlank size={18} />
              <p className="text-sm font-semibold">{t('stats.scheduled')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">{nf.format(queue.length)}</p>
            <p className="mt-1 text-xs text-slate-500">{t('stats.scheduledSub')}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2 text-slate-500">
              <CheckCircle size={18} />
              <p className="text-sm font-semibold">{t('stats.published')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">{nf.format(publishedThisWeek)}</p>
            <p className="mt-1 text-xs text-slate-500">{t('stats.publishedSub')}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2 text-slate-500">
              <Heart size={18} />
              <p className="text-sm font-semibold">{t('stats.avgEngagement')}</p>
            </div>
            <p className="mt-2 text-3xl font-extrabold">{avgEngagement.toFixed(1)}%</p>
            <p className="mt-1 text-xs text-slate-500">{t('stats.avgEngagementSub')}</p>
          </div>
        </section>

        {/* Accounts overview */}
        <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-lg font-extrabold">{t('accounts.title')}</h2>
          <p className="mt-1 text-sm text-slate-500">{t('accounts.subtitle')}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORMS.map((p) => {
              const Icon = PLATFORM_ICON[p.id]
              return (
                <div key={p.id} className="rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-100">
                  <div className="flex items-center gap-2">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${PLATFORM_COLOR[p.id]}`}>
                      <Icon size={20} weight="fill" />
                    </span>
                    <p className="text-sm font-extrabold">{t(`platforms.${p.id}`)}</p>
                  </div>
                  <p className="mt-3 text-2xl font-extrabold">{nf.format(p.followers)}</p>
                  <p className="text-xs text-slate-500">{t('accounts.followers')}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className={`flex items-center gap-1 text-xs font-bold ${p.growth >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      <TrendUp size={14} />
                      {p.growth >= 0 ? '+' : ''}
                      {nf.format(p.growth)} {t('accounts.growth')}
                    </p>
                    <p className="text-xs font-bold text-violet-700">{p.engagement.toFixed(1)}% {t('accounts.engagement')}</p>
                  </div>
                  <svg viewBox="0 0 100 36" className="mt-2 h-9 w-full" role="img" aria-label={t(`platforms.${p.id}`)}>
                    <polyline
                      points={sparkPoints(p.spark)}
                      fill="none"
                      stroke="#7c3aed"
                      strokeWidth="2"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              )
            })}
          </div>
          <p className="mt-4 border-t border-slate-100 pt-3 text-sm font-bold text-slate-700">
            {t('accounts.total')}: {nf.format(totalFollowers)}
          </p>
        </section>

        {/* Chart + Heatmap */}
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ChartBar size={20} className="text-sky-600" />
                <h2 className="text-lg font-extrabold">{t('chart.title')}</h2>
              </div>
              <div className="flex gap-2">
                {([7, 30] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    className={`rounded-full px-3.5 py-1.5 text-sm font-bold ring-1 transition-colors ${
                      range === r
                        ? 'bg-sky-600 text-white ring-sky-600'
                        : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {t(r === 7 ? 'chart.range7' : 'chart.range30')}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-1 text-sm text-slate-500">{t('chart.subtitle')}</p>
            <p className="mt-3 text-sm font-bold text-slate-700">
              {t('chart.total')}: {nf.format(chartTotal)} · {t('chart.likes')} {nf.format(chartLikes)} ·{' '}
              {t('chart.comments')} {nf.format(chartComments)} · {t('chart.shares')} {nf.format(chartShares)}
            </p>
            <svg viewBox="0 0 640 240" className="mt-4 w-full" role="img" aria-label={t('chart.title')}>
              {[0.25, 0.5, 0.75, 1].map((f) => (
                <line key={f} x1="0" x2="640" y1={200 - f * 160} y2={200 - f * 160} stroke="#e2e8f0" strokeWidth="1" />
              ))}
              {chartDays.map((d, i) => {
                const w = 640 / chartDays.length
                const h = (d.total / chartMax) * 160
                const x = i * w + w * 0.18
                const bw = w * 0.64
                const cx = x + bw / 2
                const cy = 200 - h
                return (
                  <g key={d.label}>
                    <rect x={x} y={cy} width={bw} height={h} rx={range === 30 ? 2 : 6} fill="#0284c7" />
                    {range === 7 && (
                      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369a1">
                        {nf.format(d.total)}
                      </text>
                    )}
                    <text x={cx} y={218} textAnchor="middle" fontSize="10" fill="#64748b">
                      {d.label}
                    </text>
                  </g>
                )
              })}
              <polyline
                points={chartDays
                  .map((d, i) => {
                    const w = 640 / chartDays.length
                    const cx = i * w + w * 0.5
                    const cy = 200 - (d.total / chartMax) * 160
                    return `${cx},${cy}`
                  })
                  .join(' ')}
                fill="none"
                stroke="#7c3aed"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </section>

          {/* Heatmap */}
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
            <div className="flex items-center gap-2">
              <Clock size={20} className="text-violet-600" />
              <h2 className="text-lg font-extrabold">{t('heatmap.title')}</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">{t('heatmap.subtitle')}</p>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-center text-xs">
                <thead>
                  <tr>
                    <th className="py-1 pe-2 text-start font-bold text-slate-500"></th>
                    {HEAT_SLOTS.map((s) => (
                      <th key={s} className="py-1 font-bold text-slate-500">{s}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DAY_KEYS.map((dk, di) => (
                    <tr key={dk}>
                      <td className="py-1 pe-2 text-start font-bold text-slate-700">{t(`days.${dk}`)}</td>
                      {HEAT_SLOTS.map((slot) => {
                        const cell = HEATMAP.find((c) => c.day === di && c.time === slot)!
                        const selected = heatSel?.day === di && heatSel?.time === slot
                        return (
                          <td key={slot} className="p-1">
                            <button
                              type="button"
                              onClick={() => setHeatSel({ day: di, time: slot })}
                              title={`${t(`days.${dk}`)} ${slot} — ${cell.avg}%`}
                              className={`w-full rounded-lg px-1 py-2 font-bold transition-colors ${HEAT_STYLE[cell.level]} ${
                                selected ? 'ring-2 ring-slate-900 ring-offset-2' : 'ring-1 ring-transparent'
                              }`}
                            >
                              {cell.avg.toFixed(1)}%
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-sky-100 ring-1 ring-sky-200" />{t('heatmap.low')}</span>
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-sky-300" />{t('heatmap.medium')}</span>
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-violet-600" />{t('heatmap.high')}</span>
            </div>
            {selectedHeat && heatSel ? (
              <p className="mt-4 rounded-xl bg-violet-50 px-4 py-3 text-sm font-bold text-violet-900 ring-1 ring-violet-200">
                {t(`days.${DAY_KEYS[heatSel.day]}`)} {heatSel.time} — {t(`heatmap.${selectedHeat.level}`)},{' '}
                {selectedHeat.avg.toFixed(1)}% {t('heatmap.avgEngagement')}
              </p>
            ) : (
              <p className="mt-4 text-sm text-slate-500">{t('heatmap.pick')}</p>
            )}
          </section>
        </div>

        {/* Composer */}
        <section id="composer" className="mt-6 scroll-mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center gap-2">
            <PencilSimple size={20} className="text-sky-600" />
            <h2 className="text-lg font-extrabold">{t('composer.title')}</h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">{t('composer.subtitle')}</p>
          <div className="mt-5">
            <p className="mb-2 text-xs font-bold text-slate-600">{t('composer.platforms')}</p>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((p) => {
                const Icon = PLATFORM_ICON[p.id]
                const checked = compPlatforms.includes(p.id)
                return (
                  <label
                    key={p.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-sm font-bold ring-1 transition-colors ${
                      checked ? 'bg-sky-600 text-white ring-sky-600' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePlatform(p.id)}
                      className="sr-only"
                    />
                    <Icon size={16} weight="fill" />
                    {t(`platforms.${p.id}`)}
                    <span className={checked ? 'text-sky-100' : 'text-slate-400'}>
                      · {nf.format(PLATFORM_LIMITS[p.id])}
                    </span>
                  </label>
                )
              })}
            </div>
          </div>
          <label className="mt-5 block">
            <span className="mb-1 block text-xs font-bold text-slate-600">{t('composer.textLabel')}</span>
            <textarea
              value={compText}
              onChange={(e) => setCompText(e.target.value)}
              placeholder={t('composer.textPlaceholder')}
              rows={3}
              className="w-full rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
            <span className={`font-bold ${overLimit ? 'text-rose-600' : 'text-slate-600'}`}>
              {nf.format(compText.length)} / {nf.format(minLimit)} {t('composer.chars')}
              {compPlatforms.length > 0 && ` · ${t('composer.limit')} ${nf.format(minLimit)}`}
            </span>
            {overLimit && (
              <span className="font-bold text-rose-600">{t('composer.overLimit')}</span>
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label>
              <span className="mb-1 block text-xs font-bold text-slate-600">{t('composer.dateLabel')}</span>
              <input
                type="date"
                value={compDate}
                onChange={(e) => setCompDate(e.target.value)}
                className="rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </label>
            <label>
              <span className="mb-1 block text-xs font-bold text-slate-600">{t('composer.timeLabel')}</span>
              <input
                type="time"
                value={compTime}
                onChange={(e) => setCompTime(e.target.value)}
                className="rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </label>
            <button
              type="button"
              onClick={submitComposer}
              className="flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-700"
            >
              <Plus size={16} weight="bold" />
              {editingId ? t('composer.update') : t('composer.submit')}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null)
                  setCompText('')
                  setCompPlatforms(['instagram'])
                }}
                className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
              >
                {t('actions.cancel')}
              </button>
            )}
          </div>
          {compError && (
            <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
              {compError}
            </p>
          )}
          {compNotice && (
            <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200">
              {compNotice}
            </p>
          )}
        </section>

        {/* Queue + Published */}
        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-3">
            <div className="flex items-center gap-2">
              <CalendarBlank size={20} className="text-sky-600" />
              <h2 className="text-lg font-extrabold">{t('queue.title')}</h2>
              <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-extrabold text-sky-800">
                {nf.format(queue.length)}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">{t('queue.subtitle')}</p>
            {queue.length === 0 ? (
              <p className="mt-5 text-sm text-slate-500">{t('queue.empty')}</p>
            ) : (
              <ul className="mt-5 space-y-4">
                {queue.map((post) => (
                  <li key={post.id} className="rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-100">
                    <div className="flex flex-wrap items-center gap-2">
                      {post.platforms.map((pid) => {
                        const Icon = PLATFORM_ICON[pid]
                        return (
                          <span key={pid} className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${PLATFORM_COLOR[pid]}`}>
                            <Icon size={14} weight="fill" />
                            {t(`platforms.${pid}`)}
                          </span>
                        )
                      })}
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                        {t('queue.statusScheduled')}
                      </span>
                      <span className="ms-auto flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <Clock size={14} />
                        {post.date} · {post.time}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold">{post.text}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => publishNow(post.id)}
                        className="flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-700"
                      >
                        <PaperPlaneTilt size={14} />
                        {t('queue.publishNow')}
                      </button>
                      <button
                        type="button"
                        onClick={() => editPost(post)}
                        className="flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
                      >
                        <PencilSimple size={14} />
                        {t('queue.edit')}
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePost(post.id)}
                        className="flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-rose-700 ring-1 ring-rose-300 hover:bg-rose-50"
                      >
                        <Trash size={14} />
                        {t('queue.delete')}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
            <div className="flex items-center gap-2">
              <CheckCircle size={20} className="text-emerald-600" />
              <h2 className="text-lg font-extrabold">{t('queue.published')}</h2>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                {nf.format(published.length)}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">{t('stats.publishedSub')}</p>
            {published.length === 0 ? (
              <p className="mt-5 text-sm text-slate-500">{t('queue.publishedEmpty')}</p>
            ) : (
              <ul className="mt-5 space-y-4">
                {published.map((post) => (
                  <li key={post.id} className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-100">
                    <div className="flex flex-wrap items-center gap-2">
                      {post.platforms.map((pid) => {
                        const Icon = PLATFORM_ICON[pid]
                        return (
                          <span key={pid} className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${PLATFORM_COLOR[pid]}`}>
                            <Icon size={14} weight="fill" />
                            {t(`platforms.${pid}`)}
                          </span>
                        )
                      })}
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                        {t('queue.statusPublished')}
                      </span>
                      <span className="ms-auto text-xs font-semibold text-slate-500">
                        {post.date} · {post.time}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold">{post.text}</p>
                    <p className="mt-2 flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
                      <span className="flex items-center gap-1"><Heart size={14} />{nf.format(post.likes)}</span>
                      <span className="flex items-center gap-1"><ChatCircleText size={14} />{nf.format(post.comments)}</span>
                      <span className="flex items-center gap-1"><ShareNetwork size={14} />{nf.format(post.shares)}</span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Mentions */}
        <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center gap-2">
            <Chats size={20} className="text-violet-600" />
            <h2 className="text-lg font-extrabold">{t('mentions.title')}</h2>
            <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-extrabold text-violet-800">
              {nf.format(filteredMentions.length)} / {nf.format(MENTIONS.length)}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">{t('mentions.subtitle')}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600">{t('mentions.filterBy')}:</span>
            <select
              value={mentionPlatform}
              onChange={(e) => setMentionPlatform(e.target.value as 'all' | PlatformId)}
              className="rounded-lg bg-white px-3 py-1.5 text-sm font-bold ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-600"
            >
              <option value="all">{t('mentions.all')}</option>
              {PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>{t(`platforms.${p.id}`)}</option>
              ))}
            </select>
            {(['all', 'replied', 'unreplied'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setMentionFilter(f)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-bold ring-1 transition-colors ${
                  mentionFilter === f
                    ? 'bg-violet-600 text-white ring-violet-600'
                    : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                {t(`mentions.${f}`)}
                {f === 'replied' ? ` · ${nf.format(repliedCount)}` : ''}
                {f === 'unreplied' ? ` · ${nf.format(MENTIONS.length - repliedCount)}` : ''}
              </button>
            ))}
          </div>
          <ul className="mt-5 space-y-4">
            {filteredMentions.map((m) => {
              const Icon = PLATFORM_ICON[m.platform]
              const reply = replies[m.id]
              return (
                <li key={m.id} className="rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-100">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-600 text-xs font-extrabold text-white">
                      {m.author.charAt(0)}
                    </span>
                    <p className="text-sm font-extrabold">{m.author}</p>
                    <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${PLATFORM_COLOR[m.platform]}`}>
                      <Icon size={14} weight="fill" />
                      {t(`platforms.${m.platform}`)}
                    </span>
                    <span className="ms-auto text-xs font-semibold text-slate-500">{m.time}</span>
                    {reply && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                        {t('mentions.repliedLabel')}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm">{m.text}</p>
                  {reply ? (
                    <p className="mt-3 rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200">
                      <span className="font-bold text-sky-700">{t('mentions.yourReply')}: </span>
                      {reply}
                    </p>
                  ) : (
                    <div className="mt-3 flex gap-2">
                      <input
                        value={drafts[m.id] ?? ''}
                        onChange={(e) => setDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') sendReply(m.id)
                        }}
                        placeholder={t('mentions.replyPlaceholder')}
                        className="min-w-0 flex-1 rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-600"
                      />
                      <button
                        type="button"
                        onClick={() => sendReply(m.id)}
                        className="flex shrink-0 items-center gap-1 rounded-lg bg-violet-600 px-3 py-2 text-xs font-bold text-white hover:bg-violet-700"
                      >
                        <PaperPlaneTilt size={14} />
                        {t('mentions.replyButton')}
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>

        <footer className="mt-8 border-t border-slate-200 pt-4 pb-2 text-center text-xs text-slate-500">
          <p>{t('footer.demo')}</p>
          <p className="mt-1">{t('footer.madeWith')}</p>
        </footer>
      </div>
    </div>
  )
}
