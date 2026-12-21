import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import {
  Radar,
  Bookmark,
  User,
  PlusCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Check,
  LogOut,
  Sparkles,
  Building2,
  MapPin,
  Calendar,
  Loader2,
  Trash2,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
  Target,
  Flame,
  ListChecks,
  Globe,
  Mail,
  Copy,
  Search,
} from 'lucide-react'

const CATEGORIES = [
  { id: 'lighting', ru: 'Освещение', en: 'Lighting' },
  { id: 'furniture', ru: 'Мебель', en: 'Furniture' },
  { id: 'fitout', ru: 'Отделка / Fit-out', en: 'Fit-out' },
  { id: 'signage', ru: 'Вывески и навигация', en: 'Signage' },
  { id: 'decor', ru: 'Декор', en: 'Decor' },
  { id: 'mep', ru: 'Инженерия / MEP', en: 'MEP / Engineering' },
]

const STAGES = [
  { id: 'S0', ru: 'S0 · Идея / анонс', en: 'S0 · Idea / Announce' },
  { id: 'S1', ru: 'S1 · Планирование', en: 'S1 · Planning' },
  { id: 'S2', ru: 'S2 · Аренда / проект', en: 'S2 · Lease / Design' },
  { id: 'S3', ru: 'S3 · Тендер / стройка', en: 'S3 · Tender / Fit-out' },
  { id: 'S4', ru: 'S4 · Предоткрытие', en: 'S4 · Pre-opening' },
]

const BUSINESS_ROLES = [
  { id: 'manufacturer', ru: 'Производитель', en: 'Manufacturer' },
  { id: 'distributor', ru: 'Дистрибьютор / поставщик', en: 'Distributor / Supplier' },
  { id: 'general_contractor', ru: 'Генподрядчик', en: 'General Contractor' },
  { id: 'subcontractor', ru: 'Субподрядчик', en: 'Subcontractor' },
  { id: 'design_studio', ru: 'Дизайн-студия / комплектатор', en: 'Design Studio / FF&E' },
]

const VENUE_TYPES = [
  { id: 'hospitality', ru: 'Рестораны и бары', en: 'Restaurants & Bars' },
  { id: 'hotels', ru: 'Отели', en: 'Hotels' },
  { id: 'offices', ru: 'Офисы', en: 'Offices' },
  { id: 'retail', ru: 'Ритейл и бутики', en: 'Retail & Boutiques' },
]

const BUDGET_RANGES = [
  { id: 'under_20k', ru: 'До £20k', en: 'Under £20k' },
  { id: '20k_100k', ru: '£20k – £100k', en: '£20k – £100k' },
  { id: '100k_500k', ru: '£100k – £500k', en: '£100k – £500k' },
  { id: 'over_500k', ru: 'От £500k+', en: '£500k+' },
]

const PRICE_SEGMENTS = [
  { id: 'economy', ru: 'Эконом / масс-маркет', en: 'Economy / Mass' },
  { id: 'mid', ru: 'Средний сегмент', en: 'Mid-market' },
  { id: 'premium', ru: 'Премиум и люкс', en: 'Premium & Luxury' },
]

const GEOGRAPHIES = [
  { id: 'london', ru: 'Только Лондон', en: 'London only' },
  { id: 'uk', ru: 'Вся Великобритания', en: 'All UK' },
  { id: 'europe', ru: 'Великобритания и Европа', en: 'UK & Europe' },
]

const STRENGTHS = [
  { id: 'custom', ru: 'Кастомное производство', en: 'Bespoke / Custom' },
  { id: 'fast_delivery', ru: 'Быстрые сроки / склад', en: 'Fast lead times / Stock' },
  { id: 'competitive_price', ru: 'Конкурентная цена', en: 'Competitive pricing' },
  { id: 'turnkey', ru: 'Монтаж «под ключ»', en: 'Turnkey installation' },
  { id: 'eco_certified', ru: 'Эко-материалы / сертификаты', en: 'Eco / Certified' },
]

const ROLES_LABEL = {
  operator: { ru: 'Заказчик / оператор', en: 'Operator / Client' },
  interior_studio: { ru: 'Интерьерная студия', en: 'Interior Studio' },
  architect: { ru: 'Архитектор', en: 'Architect' },
  ffe_buyer: { ru: 'Комплектатор FF&E', en: 'FF&E Buyer' },
  contractor: { ru: 'Генподрядчик', en: 'Contractor' },
}

const STATUS_BADGE = {
  CONFIRMED: { ru: 'Подтверждено', en: 'Confirmed', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  REPORTED: { ru: 'Сообщалось', en: 'Reported', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  INFERRED: { ru: 'Гипотеза', en: 'Hypothesis', cls: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
  UNKNOWN: { ru: 'Не установлено', en: 'Unknown', cls: 'bg-zinc-700/40 text-zinc-400 border-zinc-600/40' },
  CONFLICTED: { ru: 'В проверке', en: 'Conflicted', cls: 'bg-red-500/15 text-red-300 border-red-500/30' },
}

function getScoreBadgeClass(score) {
  if (score >= 75) return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
  if (score >= 45) return 'bg-amber-500/15 text-amber-300 border-amber-500/30'
  return 'bg-red-500/15 text-red-300 border-red-500/30'
}

function getLinkedInSearchUrl(orgName) {
  const query = encodeURIComponent(`"${orgName}" (FF&E OR Procurement OR Director OR Buyer)`)
  return `https://www.linkedin.com/search/results/people/?keywords=${query}`
}

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [lang, setLang] = useState('ru')
  const [tab, setTab] = useState('radar')
  const [onboardingStep, setOnboardingStep] = useState(1)
  const [profileSavedToast, setProfileSavedToast] = useState(false)

  const [projects, setProjects] = useState([])
  const [watchlist, setWatchlist] = useState([])
  const [insights, setInsights] = useState({})
  const [analyzingId, setAnalyzingId] = useState(null)
  const [analyzeError, setAnalyzeError] = useState({})
  const [copiedId, setCopiedId] = useState(null)

  const [onlyMyInterests, setOnlyMyInterests] = useState(false)
  const [stageFilter, setStageFilter] = useState('ALL')
  const [expandedId, setExpandedId] = useState(null)

  // Auth state
  const [authMode, setAuthMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authMsg, setAuthMsg] = useState('')

  // Admin state
  const [sigUrl, setSigUrl] = useState('')
  const [sigType, setSigType] = useState('news')
  const [sigText, setSigText] = useState('')
  const [sigLoading, setSigLoading] = useState(false)
  const [sigResult, setSigResult] = useState(null)
  const [rssLoading, setRssLoading] = useState(false)
  const [rssResult, setRssResult] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session?.user) {
      loadUserData(session.user.id)
    }
  }, [session])

  async function loadUserData(userId) {
    const [{ data: prof }, { data: projs }, { data: watch }, { data: ins }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('projects').select('*, project_roles(*), sources(*)').order('created_at', { ascending: false }),
      supabase.from('watchlist').select('project_id').eq('user_id', userId),
      supabase.from('user_project_insights').select('*').eq('user_id', userId),
    ])

    if (prof) {
      setProfile(prof)
      if (prof.locale) setLang(prof.locale)
    }
    if (projs) setProjects(projs)
    if (watch) setWatchlist(watch.map((w) => w.project_id))
    if (ins) {
      const map = {}
      ins.forEach((item) => {
        map[item.project_id] = item
      })
      setInsights(map)
    }
  }

  async function handleAnalyzeForUser(projectId) {
    if (!session?.user) return
    setAnalyzingId(projectId)
    setAnalyzeError((prev) => ({ ...prev, [projectId]: null }))
    try {
      const { data, error } = await supabase.functions.invoke('analyze-for-user', {
        body: { project_id: projectId, user_id: session.user.id },
      })
      if (error) throw error
      if (data?.error) throw new Error(data.error)
      setInsights((prev) => ({ ...prev, [projectId]: data }))
    } catch (err) {
      setAnalyzeError((prev) => ({ ...prev, [projectId]: err.message }))
    } finally {
      setAnalyzingId(null)
    }
  }

  function handleCopyEmail(projectId, text) {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopiedId(projectId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  async function handleAuth(e) {
    e.preventDefault()
    setAuthError('')
    setAuthMsg('')

    if (authMode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setAuthError(error.message)
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setAuthError(error.message)
      else setAuthMsg(lang === 'ru' ? 'Аккаунт создан!' : 'Account created!')
    }
  }

  async function saveProfile(updates, showToast = false) {
    if (!session?.user) return
    const next = { ...profile, ...updates, updated_at: new Date().toISOString() }
    setProfile(next)
    await supabase.from('profiles').update(updates).eq('id', session.user.id)
    if (showToast) {
      setProfileSavedToast(true)
      setTimeout(() => setProfileSavedToast(false), 2000)
    }
  }

  function updateLocalProfile(updates) {
    setProfile((prev) => ({ ...prev, ...updates }))
  }

  function toggleArrayItem(arr = [], item) {
    const safeArr = arr || []
    return safeArr.includes(item) ? safeArr.filter((i) => i !== item) : [...safeArr, item]
  }

  async function toggleWatchlist(projectId) {
    if (!session?.user) return
    const exists = watchlist.includes(projectId)
    if (exists) {
      setWatchlist(watchlist.filter((id) => id !== projectId))
      await supabase.from('watchlist').delete().eq('user_id', session.user.id).eq('project_id', projectId)
    } else {
      setWatchlist([...watchlist, projectId])
      await supabase.from('watchlist').insert({ user_id: session.user.id, project_id: projectId })
    }
  }

  async function handlePublish(projectId) {
    const { error } = await supabase.from('projects').update({ publish_status: 'published' }).eq('id', projectId)
    if (!error) {
      setProjects(projects.map((p) => (p.id === projectId ? { ...p, publish_status: 'published' } : p)))
    }
  }

  async function handleDeleteProject(projectId) {
    const { error } = await supabase.from('projects').delete().eq('id', projectId)
    if (!error) {
      setProjects(projects.filter((p) => p.id !== projectId))
    }
  }

  async function handleRunRss() {
    setRssLoading(true)
    setRssResult(null)
    try {
      const { data, error } = await supabase.functions.invoke('fetch-rss', { body: {} })
      if (error) throw error
      setRssResult(data)
      if (session?.user) await loadUserData(session.user.id)
    } catch (err) {
      setRssResult({ error: err.message })
    } finally {
      setRssLoading(false)
    }
  }

  async function handleAnalyzeSignal(e) {
    e.preventDefault()
    setSigLoading(true)
    setSigResult(null)
    try {
      const { data, error } = await supabase.functions.invoke('analyze-signal', {
        body: { url: sigUrl, source_type: sigType, text: sigText },
      })
      if (error) throw error
      setSigResult(data)
      if (data?.saved) {
        setSigUrl('')
        setSigText('')
        if (session?.user) await loadUserData(session.user.id)
      }
    } catch (err) {
      setSigResult({ error: err.message })
    } finally {
      setSigLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#101216] text-[#E4C99A]">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  // 1. ЭКРАН ВХОДА / РЕГИСТРАЦИИ
  if (!session) {
    return (
      <div className="min-h-screen bg-[#101216] text-gray-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#161920] border border-[#242934] rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-xs tracking-widest text-[#E4C99A] uppercase font-semibold">Fitout Signal</div>
              <h1 className="text-xl font-semibold mt-1">
                {authMode === 'login' ? (lang === 'ru' ? 'Вход в кабинет' : 'Sign In') : (lang === 'ru' ? 'Создать аккаунт' : 'Create Account')}
              </h1>
            </div>
            <button
              onClick={() => setLang(lang === 'ru' ? 'en' : 'ru')}
              className="text-xs px-2.5 py-1 rounded-lg bg-[#101216] border border-[#242934] text-[#E4C99A]"
            >
              {lang.toUpperCase()}
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101216] border border-[#242934] focus:border-[#E4C99A] outline-none text-sm"
                placeholder="name@company.com"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">{lang === 'ru' ? 'Пароль' : 'Password'}</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#101216] border border-[#242934] focus:border-[#E4C99A] outline-none text-sm"
                placeholder="••••••••"
              />
            </div>

            {authError && <div className="text-xs text-red-400 bg-red-500/10 p-2.5 rounded-lg">{authError}</div>}
            {authMsg && <div className="text-xs text-emerald-300 bg-emerald-500/10 p-2.5 rounded-lg">{authMsg}</div>}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#E4C99A] text-[#101216] font-semibold text-sm hover:opacity-90 transition"
            >
              {authMode === 'login' ? (lang === 'ru' ? 'Войти' : 'Sign In') : (lang === 'ru' ? 'Зарегистрироваться' : 'Sign Up')}
            </button>
          </form>

          <button
            onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
            className="w-full mt-4 text-xs text-gray-400 hover:text-[#E4C99A] transition"
          >
            {authMode === 'login'
              ? (lang === 'ru' ? 'Нет аккаунта? Зарегистрироваться' : "Don't have an account? Sign up")
              : (lang === 'ru' ? 'Уже есть аккаунт? Войти' : 'Already have an account? Sign in')}
          </button>
        </div>
      </div>
    )
  }

  // 2. ПОШАГОВАЯ АНКЕТА ОНБОРДИНГА (4 ШАГА)
  if (profile && !profile.onboarding_completed) {
    return (
      <div className="min-h-screen bg-[#101216] text-gray-100 flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-[#161920] border border-[#242934] rounded-2xl p-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="tracking-widest text-[#E4C99A] uppercase font-semibold">
                {lang === 'ru' ? `Настройка ИИ-аналитика · Шаг ${onboardingStep} из 4` : `AI Analyst Setup · Step ${onboardingStep} of 4`}
              </span>
              <button
                onClick={() => setLang(lang === 'ru' ? 'en' : 'ru')}
                className="px-2 py-0.5 rounded bg-[#101216] border border-[#242934] text-[#E4C99A]"
              >
                {lang.toUpperCase()}
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`h-1 rounded-full transition ${s <= onboardingStep ? 'bg-[#E4C99A]' : 'bg-[#242934]'}`}
                />
              ))}
            </div>
          </div>

          {onboardingStep === 1 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-semibold">
                  {lang === 'ru' ? 'Профиль вашей компании' : 'Your Company Profile'}
                </h1>
                <p className="text-xs text-gray-400 mt-1">
                  {lang === 'ru' ? 'Поможет ассистенту отбирать только релевантные объекты.' : 'Helps the AI filter only relevant projects.'}
                </p>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'Название компании' : 'Company Name'}</label>
                <input
                  type="text"
                  value={profile.company_name || ''}
                  onChange={(e) => updateLocalProfile({ company_name: e.target.value })}
                  placeholder={lang === 'ru' ? 'Например: Lumina Bespoke Ltd' : 'e.g. Lumina Bespoke Ltd'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101216] border border-[#242934] focus:border-[#E4C99A] outline-none text-sm"
                />
              </div>

              <div>
                <div className="text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'Ваша роль на рынке' : 'Your Business Role'}</div>
                <div className="flex flex-wrap gap-2">
                  {BUSINESS_ROLES.map((r) => {
                    const active = profile.business_role === r.id
                    return (
                      <button
                        key={r.id}
                        onClick={() => updateLocalProfile({ business_role: r.id })}
                        className={`px-3 py-1.5 rounded-lg border text-xs transition ${
                          active ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]' : 'bg-[#101216] border-[#242934] text-gray-300'
                        }`}
                      >
                        {r[lang]}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'Категории закупок' : 'Procurement Categories'}</div>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => {
                    const active = (profile.categories || []).includes(cat.id)
                    return (
                      <button
                        key={cat.id}
                        onClick={() => updateLocalProfile({ categories: toggleArrayItem(profile.categories, cat.id) })}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs transition ${
                          active ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]' : 'bg-[#101216] border-[#242934] text-gray-300'
                        }`}
                      >
                        <span>{cat[lang]}</span>
                        {active && <Check className="w-3.5 h-3.5" />}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'Типы объектов' : 'Venue Types'}</div>
                <div className="grid grid-cols-2 gap-2">
                  {VENUE_TYPES.map((v) => {
                    const active = (profile.venue_types || []).includes(v.id)
                    return (
                      <button
                        key={v.id}
                        onClick={() => updateLocalProfile({ venue_types: toggleArrayItem(profile.venue_types, v.id) })}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs transition ${
                          active ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]' : 'bg-[#101216] border-[#242934] text-gray-300'
                        }`}
                      >
                        <span>{v[lang]}</span>
                        {active && <Check className="w-3.5 h-3.5" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {onboardingStep === 2 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-semibold">
                  {lang === 'ru' ? 'Экономика и масштаб' : 'Economics & Scale'}
                </h1>
                <p className="text-xs text-gray-400 mt-1">
                  {lang === 'ru' ? 'По этим параметрам ИИ будет оценивать рентабельность проектов для вас.' : 'Used by the AI to assess project profitability for you.'}
                </p>
              </div>

              <div>
                <div className="text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'Комфортный чек / бюджет поставки' : 'Target Deal Size'}</div>
                <div className="grid grid-cols-2 gap-2">
                  {BUDGET_RANGES.map((b) => {
                    const active = profile.budget_range === b.id
                    return (
                      <button
                        key={b.id}
                        onClick={() => updateLocalProfile({ budget_range: b.id })}
                        className={`px-3 py-2.5 rounded-xl border text-xs transition ${
                          active ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]' : 'bg-[#101216] border-[#242934] text-gray-300'
                        }`}
                      >
                        {b[lang]}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'Ценовой сегмент' : 'Price Segment'}</div>
                <div className="flex flex-wrap gap-2">
                  {PRICE_SEGMENTS.map((p) => {
                    const active = profile.price_segment === p.id
                    return (
                      <button
                        key={p.id}
                        onClick={() => updateLocalProfile({ price_segment: p.id })}
                        className={`px-3 py-2 rounded-xl border text-xs transition ${
                          active ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]' : 'bg-[#101216] border-[#242934] text-gray-300'
                        }`}
                      >
                        {p[lang]}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'География работы' : 'Geography'}</div>
                <div className="flex flex-wrap gap-2">
                  {GEOGRAPHIES.map((g) => {
                    const active = (profile.geography || 'london') === g.id
                    return (
                      <button
                        key={g.id}
                        onClick={() => updateLocalProfile({ geography: g.id })}
                        className={`px-3 py-2 rounded-xl border text-xs transition ${
                          active ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]' : 'bg-[#101216] border-[#242934] text-gray-300'
                        }`}
                      >
                        {g[lang]}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'Интересующие стадии' : 'Target Stages'}</div>
                <div className="flex flex-wrap gap-2">
                  {STAGES.map((st) => {
                    const active = (profile.stages || []).includes(st.id)
                    return (
                      <button
                        key={st.id}
                        onClick={() => updateLocalProfile({ stages: toggleArrayItem(profile.stages, st.id) })}
                        className={`px-3 py-1.5 rounded-lg border text-xs transition ${
                          active ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]' : 'bg-[#101216] border-[#242934] text-gray-400'
                        }`}
                      >
                        {st[lang]}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {onboardingStep === 3 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-semibold">
                  {lang === 'ru' ? 'Ваши сильные стороны' : 'Your Key Strengths'}
                </h1>
                <p className="text-xs text-gray-400 mt-1">
                  {lang === 'ru' ? 'ИИ будет использовать это, чтобы подбирать точный угол подачи в первом письме.' : 'The AI will use this to craft your entry angle and pitch.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {STRENGTHS.map((s) => {
                  const active = (profile.strengths || []).includes(s.id)
                  return (
                    <button
                      key={s.id}
                      onClick={() => updateLocalProfile({ strengths: toggleArrayItem(profile.strengths, s.id) })}
                      className={`px-3 py-2 rounded-xl border text-xs transition flex items-center gap-1.5 ${
                        active ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]' : 'bg-[#101216] border-[#242934] text-gray-300'
                      }`}
                    >
                      <span>{s[lang]}</span>
                      {active && <Check className="w-3.5 h-3.5" />}
                    </button>
                  )
                })}
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5">
                  {lang === 'ru' ? 'Коротко о вас (1–2 предложения)' : 'Short pitch about your company'}
                </label>
                <textarea
                  rows={3}
                  value={profile.company_bio || ''}
                  onChange={(e) => updateLocalProfile({ company_bio: e.target.value })}
                  placeholder={lang === 'ru'
                    ? 'Например: Производим архитектурный свет на заказ для бутик-отелей и ресторанов, срок поставки 4 недели.'
                    : 'e.g. We manufacture bespoke architectural lighting for boutique hotels with a 4-week lead time.'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101216] border border-[#242934] focus:border-[#E4C99A] outline-none text-sm"
                />
              </div>
            </div>
          )}

          {onboardingStep === 4 && (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-semibold">
                  {lang === 'ru' ? 'Ваши связи и стоп-факторы' : 'Network & Stop-Factors'}
                </h1>
                <p className="text-xs text-gray-400 mt-1">
                  {lang === 'ru' ? 'Если знакомая студия или оператор всплывёт в новом проекте, мы сразу подсветим тёплый вход.' : 'If a known studio or operator appears in a new project, we will highlight a warm entry.'}
                </p>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5">
                  {lang === 'ru' ? 'С кем уже работали (через запятую)' : 'Past clients / partners (comma-separated)'}
                </label>
                <textarea
                  rows={3}
                  value={profile.known_contacts || ''}
                  onChange={(e) => updateLocalProfile({ known_contacts: e.target.value })}
                  placeholder={lang === 'ru'
                    ? 'Например: Soho House, Martin Brudnizki, ISG, Fettle Design'
                    : 'e.g. Soho House, Martin Brudnizki, ISG, Fettle Design'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101216] border border-[#242934] focus:border-[#E4C99A] outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5">
                  {lang === 'ru' ? 'Стоп-факторы (что отсеивать)' : 'Stop-factors (what to skip)'}
                </label>
                <textarea
                  rows={2}
                  value={profile.stop_factors || ''}
                  onChange={(e) => updateLocalProfile({ stop_factors: e.target.value })}
                  placeholder={lang === 'ru'
                    ? 'Например: Не берём маленькие кофейни и проекты без дизайн-студии'
                    : 'e.g. Skip small coffee shops and projects without an interior studio'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101216] border border-[#242934] focus:border-[#E4C99A] outline-none text-sm"
                />
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            {onboardingStep > 1 && (
              <button
                onClick={() => setOnboardingStep(onboardingStep - 1)}
                className="px-4 py-3 rounded-xl bg-[#101216] border border-[#242934] text-gray-300 text-sm flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> {lang === 'ru' ? 'Назад' : 'Back'}
              </button>
            )}
            {onboardingStep < 4 ? (
              <button
                onClick={() => {
                  saveProfile(profile)
                  setOnboardingStep(onboardingStep + 1)
                }}
                className="flex-1 py-3 rounded-xl bg-[#E4C99A] text-[#101216] font-semibold text-sm flex items-center justify-center gap-1.5 hover:opacity-90 transition"
              >
                {lang === 'ru' ? 'Далее' : 'Next'} <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => saveProfile({ ...profile, onboarding_completed: true })}
                className="flex-1 py-3 rounded-xl bg-[#E4C99A] text-[#101216] font-semibold text-sm hover:opacity-90 transition"
              >
                {lang === 'ru' ? 'Сохранить и открыть радар →' : 'Save & Open Radar →'}
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const draftProjects = projects.filter((p) => p.publish_status === 'draft')
  const publishedProjects = projects.filter((p) => p.publish_status === 'published')

  const filteredProjects = publishedProjects.filter((p) => {
    if (tab === 'watchlist' && !watchlist.includes(p.id)) return false
    if (stageFilter !== 'ALL' && p.stage !== stageFilter) return false
    if (tab === 'radar' && onlyMyInterests && profile?.categories?.length > 0) {
      const hasMatch = (p.categories || []).some((c) => profile.categories.includes(c))
      if (!hasMatch) return false
    }
    return true
  })

  return (
    <div className="min-h-screen bg-[#101216] text-gray-100 pb-24">
      <header className="sticky top-0 z-20 bg-[#101216]/90 backdrop-blur border-b border-[#242934]">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full border border-[#E4C99A]/60 flex items-center justify-center text-[#E4C99A]">
              <Radar className="w-4 h-4" />
            </div>
            <span className="font-semibold tracking-wider text-sm">FITOUT SIGNAL</span>
          </div>
          <button
            onClick={() => {
              const next = lang === 'ru' ? 'en' : 'ru'
              setLang(next)
              saveProfile({ locale: next })
            }}
            className="text-xs px-2.5 py-1 rounded-lg bg-[#161920] border border-[#242934] text-[#E4C99A]"
          >
            {lang.toUpperCase()}
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-5">
        {/* РАДАР И ИЗБРАННОЕ */}
        {(tab === 'radar' || tab === 'watchlist') && (
          <div className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-xs text-[#E4C99A] uppercase tracking-wider">
                  {lang === 'ru' ? 'Великобритания / Лондон' : 'United Kingdom / London'}
                </div>
                <h1 className="text-2xl font-semibold mt-0.5">
                  {tab === 'radar'
                    ? (lang === 'ru' ? 'Возможности' : 'Opportunities')
                    : (lang === 'ru' ? 'Избранное' : 'Watchlist')}
                </h1>
              </div>
              {tab === 'radar' && profile?.categories?.length > 0 && (
                <button
                  onClick={() => setOnlyMyInterests(!onlyMyInterests)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition ${
                    onlyMyInterests
                      ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]'
                      : 'bg-[#161920] border-[#242934] text-gray-400'
                  }`}
                >
                  {onlyMyInterests
                    ? (lang === 'ru' ? 'По моему профилю' : 'My Profile')
                    : (lang === 'ru' ? 'Все проекты' : 'All Projects')}
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setStageFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs border ${
                  stageFilter === 'ALL'
                    ? 'bg-[#E4C99A] text-[#101216] border-[#E4C99A] font-medium'
                    : 'bg-[#161920] border-[#242934] text-gray-400'
                }`}
              >
                {lang === 'ru' ? 'Все стадии' : 'All stages'}
              </button>
              {STAGES.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setStageFilter(st.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs border ${
                    stageFilter === st.id
                      ? 'bg-[#E4C99A] text-[#101216] border-[#E4C99A] font-medium'
                      : 'bg-[#161920] border-[#242934] text-gray-400'
                  }`}
                >
                  {st[lang]}
                </button>
              ))}
            </div>

            {filteredProjects.length === 0 ? (
              <div className="bg-[#161920] border border-[#242934] rounded-2xl p-8 text-center text-sm text-gray-400">
                {lang === 'ru'
                  ? 'Пока нет опубликованных проектов по этим фильтрам.'
                  : 'No published projects match these filters yet.'}
              </div>
            ) : (
              filteredProjects.map((project) => {
                const isSaved = watchlist.includes(project.id)
                const isOpen = expandedId === project.id
                const insight = insights[project.id]
                const isAnalyzing = analyzingId === project.id
                const errMsg = analyzeError[project.id]

                return (
                  <div
                    key={project.id}
                    className="bg-[#161920] border border-[#242934] rounded-2xl p-4 transition hover:border-[#E4C99A]/40"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] px-2 py-0.5 rounded bg-[#E4C99A]/15 text-[#E4C99A] font-medium">
                            {project.stage}
                          </span>
                          {insight && (
                            <span className={`text-[11px] px-2 py-0.5 rounded border font-medium ${getScoreBadgeClass(insight.fit_score)}`}>
                              {insight.fit_score}% Fit
                            </span>
                          )}
                          {insight?.warm_connection && (
                            <span className="text-[11px] px-2 py-0.5 rounded border bg-orange-500/15 text-orange-300 border-orange-500/30 flex items-center gap-1">
                              <Flame className="w-3 h-3" /> {lang === 'ru' ? 'Тёплая связь' : 'Warm link'}
                            </span>
                          )}
                          {project.opening_window && (
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {project.opening_window}
                            </span>
                          )}
                        </div>
                        <h2 className="text-lg font-semibold text-white">{project.canonical_name}</h2>
                        <div className="text-xs text-gray-400 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#E4C99A]" />
                          {project.address || project.city || (lang === 'ru' ? 'Не установлено' : 'Unknown')}
                        </div>
                      </div>

                      <button
                        onClick={() => toggleWatchlist(project.id)}
                        className={`p-2 rounded-xl border transition ${
                          isSaved
                            ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]'
                            : 'bg-[#101216] border-[#242934] text-gray-400'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <p className="text-sm text-gray-300 mt-3 leading-relaxed">
                      {lang === 'ru' ? project.summary_ru : project.summary_en}
                    </p>

                    {project.categories?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {project.categories.map((catId) => {
                          const cat = CATEGORIES.find((c) => c.id === catId)
                          return (
                            <span
                              key={catId}
                              className="text-[11px] px-2 py-0.5 rounded-md bg-[#101216] border border-[#242934] text-gray-300"
                            >
                              {cat ? cat[lang] : catId}
                            </span>
                          )
                        })}
                      </div>
                    )}

                    <button
                      onClick={() => setExpandedId(isOpen ? null : project.id)}
                      className="mt-3 pt-3 border-t border-[#242934] w-full flex items-center justify-between text-xs text-[#E4C99A]"
                    >
                      <span>{isOpen ? (lang === 'ru' ? 'Скрыть детали' : 'Hide details') : (lang === 'ru' ? 'ИИ-разбор, контакты и источники' : 'AI analysis, contacts & sources')}</span>
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {isOpen && (
                      <div className="mt-4 space-y-4 text-sm">
                        {/* ПЕРСОНАЛЬНЫЙ ИИ-АНАЛИТИК С ПОИСКОМ */}
                        <div className="bg-[#101216] border border-[#E4C99A]/30 rounded-2xl p-4 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-xs text-[#E4C99A] font-semibold uppercase tracking-wider flex items-center gap-1.5">
                              <Sparkles className="w-4 h-4" />
                              {lang === 'ru' ? 'ИИ-аналитик под ваш бизнес' : 'AI Business Analyst'}
                            </div>
                            {insight && (
                              <button
                                onClick={() => handleAnalyzeForUser(project.id)}
                                disabled={isAnalyzing}
                                className="text-[11px] text-gray-400 hover:text-[#E4C99A] flex items-center gap-1 disabled:opacity-50"
                              >
                                <RefreshCw className={`w-3 h-3 ${isAnalyzing ? 'animate-spin' : ''}`} />
                                {lang === 'ru' ? 'Обновить' : 'Refresh'}
                              </button>
                            )}
                          </div>

                          {!insight ? (
                            <div className="space-y-2">
                              <p className="text-xs text-gray-400">
                                {lang === 'ru'
                                  ? 'ИИ проверит участников через Google, оценит рентабельность под ваш чек и напишет готовое письмо для захода.'
                                  : 'AI will search Google for contacts, assess profitability, and draft a tailored outreach email.'}
                              </p>
                              <button
                                onClick={() => handleAnalyzeForUser(project.id)}
                                disabled={isAnalyzing}
                                className="w-full py-2.5 rounded-xl bg-[#E4C99A] text-[#101216] font-semibold text-xs flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition"
                              >
                                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                {isAnalyzing
                                  ? (lang === 'ru' ? 'Ищу контакты и анализирую...' : 'Searching & analyzing...')
                                  : (lang === 'ru' ? 'Разобрать под мой бизнес' : 'Analyze for my business')}
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-3 text-xs">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`px-2.5 py-1 rounded-lg border font-semibold ${getScoreBadgeClass(insight.fit_score)}`}>
                                  {lang === 'ru' ? `Совпадение: ${insight.fit_score}%` : `Fit Score: ${insight.fit_score}%`}
                                </span>
                                {insight.warm_connection && (
                                  <span className="px-2.5 py-1 rounded-lg border bg-orange-500/15 text-orange-300 border-orange-500/30 font-medium flex items-center gap-1">
                                    <Flame className="w-3.5 h-3.5" />
                                    {lang === 'ru' ? 'Найдена тёплая связь!' : 'Warm connection found!'}
                                  </span>
                                )}
                              </div>

                              {/* Рентабельность */}
                              <div className="bg-[#161920] p-3 rounded-xl border border-[#242934] space-y-1">
                                <div className="text-[#E4C99A] font-medium flex items-center gap-1.5">
                                  <TrendingUp className="w-3.5 h-3.5" />
                                  {lang === 'ru' ? 'Рентабельность и выгода' : 'Profitability & Fit'}
                                </div>
                                <p className="text-gray-200 leading-relaxed">
                                  {lang === 'ru' ? insight.profitability_ru : insight.profitability_en}
                                </p>
                              </div>

                              {/* Найденные в Google контакты */}
                              {insight.verified_contacts && (
                                <div className="bg-[#161920] p-3 rounded-xl border border-emerald-500/25 space-y-1">
                                  <div className="text-emerald-300 font-medium flex items-center gap-1.5">
                                    <Globe className="w-3.5 h-3.5" />
                                    {lang === 'ru' ? 'Найденные контакты и сайты (Google)' : 'Verified Contacts & Sites (Google)'}
                                  </div>
                                  <p className="text-gray-200 leading-relaxed whitespace-pre-line">
                                    {insight.verified_contacts}
                                  </p>
                                </div>
                              )}

                              {/* Точка входа */}
                              <div className="bg-[#161920] p-3 rounded-xl border border-[#242934] space-y-1">
                                <div className="text-[#E4C99A] font-medium flex items-center gap-1.5">
                                  <Target className="w-3.5 h-3.5" />
                                  {lang === 'ru' ? 'Точка входа' : 'Entry Point'}
                                </div>
                                <p className="text-gray-200 leading-relaxed">
                                  {lang === 'ru' ? insight.entry_point_ru : insight.entry_point_en}
                                </p>
                              </div>

                              {/* План действий */}
                              {((lang === 'ru' ? insight.action_plan_ru : insight.action_plan_en) || []).length > 0 && (
                                <div className="bg-[#161920] p-3 rounded-xl border border-[#242934] space-y-2">
                                  <div className="text-[#E4C99A] font-medium flex items-center gap-1.5">
                                    <ListChecks className="w-3.5 h-3.5" />
                                    {lang === 'ru' ? 'План действий' : 'Action Plan'}
                                  </div>
                                  <ul className="space-y-1.5 text-gray-200">
                                    {(lang === 'ru' ? insight.action_plan_ru : insight.action_plan_en).map((step, idx) => (
                                      <li key={idx} className="flex gap-2 leading-relaxed">
                                        <span className="text-[#E4C99A] font-semibold">{idx + 1}.</span>
                                        <span>{step}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {/* Готовое письмо */}
                              {insight.outreach_email_en && (
                                <div className="bg-[#161920] p-3 rounded-xl border border-[#E4C99A]/30 space-y-2">
                                  <div className="flex items-center justify-between">
                                    <div className="text-[#E4C99A] font-medium flex items-center gap-1.5">
                                      <Mail className="w-3.5 h-3.5" />
                                      {lang === 'ru' ? 'Готовое письмо (EN)' : 'Draft Outreach Email'}
                                    </div>
                                    <button
                                      onClick={() => handleCopyEmail(project.id, insight.outreach_email_en)}
                                      className="px-2.5 py-1 rounded-lg bg-[#E4C99A]/15 text-[#E4C99A] hover:bg-[#E4C99A]/25 flex items-center gap-1 text-[11px] transition"
                                    >
                                      {copiedId === project.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                      {copiedId === project.id
                                        ? (lang === 'ru' ? 'Скопировано' : 'Copied')
                                        : (lang === 'ru' ? 'Скопировать' : 'Copy')}
                                    </button>
                                  </div>
                                  <pre className="text-gray-200 leading-relaxed whitespace-pre-wrap font-sans text-xs bg-[#101216] p-2.5 rounded-lg border border-[#242934]">
                                    {insight.outreach_email_en}
                                  </pre>
                                </div>
                              )}
                            </div>
                          )}

                          {errMsg && (
                            <div className="text-xs text-red-400 bg-red-500/10 p-2.5 rounded-lg">
                              {errMsg}
                            </div>
                          )}
                        </div>

                        {/* УЧАСТНИКИ + КНОПКА LINKEDIN */}
                        <div>
                          <div className="text-xs uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5" />
                            {lang === 'ru' ? 'Проектная команда' : 'Project Network'}
                          </div>
                          <div className="space-y-2">
                            {project.project_roles?.length > 0 ? (
                              project.project_roles.map((r) => {
                                const badge = STATUS_BADGE[r.status] || STATUS_BADGE.UNKNOWN
                                return (
                                  <div
                                    key={r.id}
                                    className="flex items-center justify-between gap-2 bg-[#101216] px-3 py-2 rounded-xl border border-[#242934]"
                                  >
                                    <div className="min-w-0">
                                      <div className="text-[11px] text-gray-400">
                                        {ROLES_LABEL[r.role]?.[lang] || r.role}
                                      </div>
                                      <div className="font-medium text-gray-100 truncate">
                                        {r.organization_name || (lang === 'ru' ? 'Не установлено' : 'Unknown')}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      {r.organization_name && (
                                        <a
                                          href={getLinkedInSearchUrl(r.organization_name)}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-[10px] px-2 py-1 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 hover:bg-blue-500/25 flex items-center gap-1 transition"
                                          title="Найти ЛПР в LinkedIn"
                                        >
                                          <Search className="w-3 h-3" /> LinkedIn
                                        </a>
                                      )}
                                      <span className={`text-[10px] px-2 py-0.5 rounded border ${badge.cls}`}>
                                        {badge[lang]}
                                      </span>
                                    </div>
                                  </div>
                                )
                              })
                            ) : (
                              <div className="text-xs text-gray-500">
                                {lang === 'ru' ? 'Участники пока не установлены' : 'No roles confirmed yet'}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* ИСТОЧНИКИ */}
                        {project.sources?.length > 0 && (
                          <div>
                            <div className="text-xs uppercase tracking-wider text-gray-400 mb-2">
                              {lang === 'ru' ? 'Источники и доказательства' : 'Sources & Evidence'}
                            </div>
                            <div className="space-y-2">
                              {project.sources.map((s) => (
                                <a
                                  key={s.id}
                                  href={s.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="block bg-[#101216] p-3 rounded-xl border border-[#242934] hover:border-[#E4C99A]/50 transition"
                                >
                                  <div className="flex items-center justify-between text-xs text-[#E4C99A] mb-1">
                                    <span>{s.publisher || s.source_type}</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </div>
                                  <div className="text-xs text-gray-300">{s.claim}</div>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        )}

        {/* РАСШИРЕННЫЙ ЛИЧНЫЙ КАБИНЕТ / ПРОФИЛЬ */}
        {tab === 'profile' && profile && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-[#E4C99A] uppercase tracking-wider">
                  {lang === 'ru' ? 'Бизнес-профиль для ИИ' : 'AI Business Profile'}
                </div>
                <h1 className="text-2xl font-semibold mt-0.5">{lang === 'ru' ? 'Личный кабинет' : 'Your Profile'}</h1>
              </div>
              {profileSavedToast && (
                <span className="text-xs px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {lang === 'ru' ? 'Сохранено ✓' : 'Saved ✓'}
                </span>
              )}
            </div>

            <div className="bg-[#161920] border border-[#242934] rounded-2xl p-4 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#242934]">
                <div>
                  <div className="text-xs text-gray-400">Email</div>
                  <div className="text-sm font-medium">{profile.email}</div>
                </div>
                <button
                  onClick={() => supabase.auth.signOut()}
                  className="px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-medium flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {lang === 'ru' ? 'Выйти' : 'Sign Out'}
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">{lang === 'ru' ? 'Название компании' : 'Company Name'}</label>
                  <input
                    type="text"
                    value={profile.company_name || ''}
                    onChange={(e) => updateLocalProfile({ company_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#101216] border border-[#242934] text-sm outline-none focus:border-[#E4C99A]"
                  />
                </div>
                <div>
                  <div className="text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'Роль на рынке' : 'Business Role'}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {BUSINESS_ROLES.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => updateLocalProfile({ business_role: r.id })}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs ${
                          profile.business_role === r.id
                            ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]'
                            : 'bg-[#101216] border-[#242934] text-gray-400'
                        }`}
                      >
                        {r[lang]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'Категории закупок' : 'Categories'}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.map((cat) => {
                      const active = (profile.categories || []).includes(cat.id)
                      return (
                        <button
                          key={cat.id}
                          onClick={() => updateLocalProfile({ categories: toggleArrayItem(profile.categories, cat.id) })}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs ${
                            active ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]' : 'bg-[#101216] border-[#242934] text-gray-300'
                          }`}
                        >
                          <span>{cat[lang]}</span>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'Типы объектов' : 'Venue Types'}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {VENUE_TYPES.map((v) => {
                      const active = (profile.venue_types || []).includes(v.id)
                      return (
                        <button
                          key={v.id}
                          onClick={() => updateLocalProfile({ venue_types: toggleArrayItem(profile.venue_types, v.id) })}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs ${
                            active ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]' : 'bg-[#101216] border-[#242934] text-gray-300'
                          }`}
                        >
                          <span>{v[lang]}</span>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">{lang === 'ru' ? 'Комфортный чек' : 'Deal Size'}</label>
                  <select
                    value={profile.budget_range || ''}
                    onChange={(e) => updateLocalProfile({ budget_range: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#101216] border border-[#242934] text-xs outline-none"
                  >
                    <option value="">—</option>
                    {BUDGET_RANGES.map((b) => <option key={b.id} value={b.id}>{b[lang]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">{lang === 'ru' ? 'Сегмент' : 'Segment'}</label>
                  <select
                    value={profile.price_segment || ''}
                    onChange={(e) => updateLocalProfile({ price_segment: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#101216] border border-[#242934] text-xs outline-none"
                  >
                    <option value="">—</option>
                    {PRICE_SEGMENTS.map((p) => <option key={p.id} value={p.id}>{p[lang]}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="text-xs text-gray-400 mb-1.5">{lang === 'ru' ? 'Сильные стороны' : 'Strengths'}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {STRENGTHS.map((s) => {
                      const active = (profile.strengths || []).includes(s.id)
                      return (
                        <button
                          key={s.id}
                          onClick={() => updateLocalProfile({ strengths: toggleArrayItem(profile.strengths, s.id) })}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs ${
                            active ? 'bg-[#E4C99A]/15 border-[#E4C99A] text-[#E4C99A]' : 'bg-[#101216] border-[#242934] text-gray-400'
                          }`}
                        >
                          {s[lang]}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">{lang === 'ru' ? 'Коротко о компании' : 'About Company'}</label>
                  <textarea
                    rows={2}
                    value={profile.company_bio || ''}
                    onChange={(e) => updateLocalProfile({ company_bio: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#101216] border border-[#242934] text-xs outline-none focus:border-[#E4C99A]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">{lang === 'ru' ? 'С кем уже работали (для поиска связей)' : 'Known Partners / Clients'}</label>
                  <textarea
                    rows={2}
                    value={profile.known_contacts || ''}
                    onChange={(e) => updateLocalProfile({ known_contacts: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#101216] border border-[#242934] text-xs outline-none focus:border-[#E4C99A]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">{lang === 'ru' ? 'Стоп-факторы' : 'Stop-factors'}</label>
                  <textarea
                    rows={2}
                    value={profile.stop_factors || ''}
                    onChange={(e) => updateLocalProfile({ stop_factors: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#101216] border border-[#242934] text-xs outline-none focus:border-[#E4C99A]"
                  />
                </div>
              </div>

              <button
                onClick={() => saveProfile(profile, true)}
                className="w-full py-2.5 rounded-xl bg-[#E4C99A] text-[#101216] font-semibold text-sm hover:opacity-90 transition"
              >
                {lang === 'ru' ? 'Сохранить профиль' : 'Save Profile'}
              </button>
            </div>
          </div>
        )}

        {/* АДМИНКА */}
        {tab === 'admin' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-[#E4C99A] uppercase tracking-wider">Модерация</div>
                  <h1 className="text-xl font-semibold mt-0.5">Черновики ({draftProjects.length})</h1>
                </div>
                <button
                  onClick={handleRunRss}
                  disabled={rssLoading}
                  className="px-3 py-2 rounded-xl bg-[#161920] border border-[#E4C99A]/50 text-[#E4C99A] text-xs font-medium flex items-center gap-1.5 hover:bg-[#E4C99A]/10 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${rssLoading ? 'animate-spin' : ''}`} />
                  {rssLoading ? 'Собираю...' : 'Собрать RSS сейчас'}
                </button>
              </div>

              {rssResult && (
                <div className="bg-[#161920] border border-[#242934] rounded-xl p-3 text-xs text-gray-300">
                  {rssResult.error
                    ? `Ошибка RSS: ${rssResult.error}`
                    : `Проверено: ${rssResult.checked}, новых сохранено: ${rssResult.saved}, пропущено дублей: ${rssResult.skipped}`}
                </div>
              )}

              {draftProjects.length === 0 ? (
                <div className="bg-[#161920] border border-[#242934] rounded-2xl p-5 text-center text-xs text-gray-400">
                  Новых черновиков нет. Нажми «Собрать RSS сейчас» или добавь новость вручную ниже.
                </div>
              ) : (
                draftProjects.map((draft) => (
                  <div key={draft.id} className="bg-[#161920] border border-amber-500/30 rounded-2xl p-4 space-y-3">
                    <div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 uppercase">
                        Draft · {draft.stage}
                      </span>
                      <h3 className="text-base font-semibold text-white mt-1">{draft.canonical_name}</h3>
                      <div className="text-xs text-gray-400">{draft.address || draft.city}</div>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      {lang === 'ru' ? draft.summary_ru : draft.summary_en}
                    </p>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => handlePublish(draft.id)}
                        className="flex-1 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-emerald-500/30"
                      >
                        <Check className="w-4 h-4" /> Опубликовать в Радар
                      </button>
                      <button
                        onClick={() => handleDeleteProject(draft.id)}
                        className="px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs hover:bg-red-500/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-3 pt-2 border-t border-[#242934]">
              <h2 className="text-lg font-semibold">Добавить новость вручную</h2>
              <form onSubmit={handleAnalyzeSignal} className="bg-[#161920] border border-[#242934] rounded-2xl p-4 space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">URL источника</label>
                  <input
                    type="url"
                    required
                    value={sigUrl}
                    onChange={(e) => setSigUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-[#101216] border border-[#242934] text-sm outline-none focus:border-[#E4C99A]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Тип источника</label>
                  <select
                    value={sigType}
                    onChange={(e) => setSigType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#101216] border border-[#242934] text-sm outline-none"
                  >
                    <option value="news">СМИ / Новость</option>
                    <option value="instagram">Instagram</option>
                    <option value="youtube">YouTube / Интервью</option>
                    <option value="registry">Реестр планирования</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Текст новости или поста</label>
                  <textarea
                    required
                    rows={5}
                    value={sigText}
                    onChange={(e) => setSigText(e.target.value)}
                    placeholder="Вставьте сюда текст..."
                    className="w-full px-3 py-2 rounded-xl bg-[#101216] border border-[#242934] text-sm outline-none focus:border-[#E4C99A]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sigLoading}
                  className="w-full py-2.5 rounded-xl bg-[#E4C99A] text-[#101216] font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {sigLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {sigLoading ? 'Агент анализирует...' : 'Разобрать через ИИ-агента'}
                </button>
              </form>

              {sigResult && (
                <div className="bg-[#161920] border border-[#242934] rounded-2xl p-4 text-xs">
                  {sigResult.error ? (
                    <div className="text-red-400">Ошибка: {sigResult.error}</div>
                  ) : sigResult.saved ? (
                    <div className="text-emerald-300">
                      Готово! Карточка «{sigResult.data?.project?.canonical_name}» появилась в черновиках выше.
                    </div>
                  ) : (
                    <div className="text-amber-300">Агент отклонил новость: {sigResult.reason}</div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-[#161920]/95 backdrop-blur border-t border-[#242934]">
        <div className="max-w-2xl mx-auto grid grid-cols-4 h-16">
          {[
            { id: 'radar', icon: Radar, ru: 'Радар', en: 'Radar' },
            { id: 'watchlist', icon: Bookmark, ru: 'Избранное', en: 'Saved' },
            { id: 'profile', icon: User, ru: 'Профиль', en: 'Profile' },
            { id: 'admin', icon: PlusCircle, ru: `Админ (${draftProjects.length})`, en: `Admin (${draftProjects.length})` },
          ].map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] transition ${
                  active ? 'text-[#E4C99A]' : 'text-gray-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item[lang]}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}