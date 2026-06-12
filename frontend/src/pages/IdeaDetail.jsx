import { useState, useEffect, useRef } from 'react'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8000/api' })

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .id-root {
    min-height: 100vh;
    font-family: 'DM Sans', sans-serif;
    background: #0d0d0f;
    color: #f0ede8;
  }

  .id-gradient {
    position: fixed; inset: 0; z-index: 0;
    background:
      radial-gradient(ellipse 60% 40% at 30% 0%, rgba(200,122,255,0.12) 0%, transparent 60%),
      radial-gradient(ellipse 50% 40% at 80% 90%, rgba(122,180,255,0.08) 0%, transparent 55%),
      #0d0d0f;
    pointer-events: none;
  }

  .id-noise {
    position: fixed; inset: 0; z-index: 1; opacity: 0.035;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
    pointer-events: none;
  }

  .id-content { position: relative; z-index: 2; max-width: 720px; margin: 0 auto; padding: 0 1.5rem 6rem; }

  .id-nav {
    display: flex; align-items: center; justify-content: space-between;
    padding: 1.5rem 0; margin-bottom: 2rem;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    position: sticky; top: 0; z-index: 10;
    background: rgba(13,13,15,0.8); backdrop-filter: blur(20px);
    margin-left: -1.5rem; margin-right: -1.5rem;
    padding-left: 1.5rem; padding-right: 1.5rem;
  }

  .id-back {
    display: flex; align-items: center; gap: 8px;
    font-size: 13px; color: rgba(240,237,232,0.4);
    background: none; border: none; cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    transition: color 0.2s;
  }
  .id-back:hover { color: #f0ede8; }

  .id-logo {
    font-family: 'Playfair Display', serif;
    font-size: 1.2rem; font-style: italic;
    background: linear-gradient(135deg, #f0ede8, #c8a882);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  }

  .id-hero { padding: 2rem 0 1.5rem; }

  .id-hero-meta { display: flex; align-items: center; gap: 10px; margin-bottom: 1rem; flex-wrap: wrap; }

  .id-type-pill {
    font-size: 10px; font-weight: 500; letter-spacing: 1.5px; text-transform: uppercase;
    padding: 4px 12px; border-radius: 100px;
    background: rgba(200,122,255,0.12); color: #c87aff;
    border: 1px solid rgba(200,122,255,0.2);
  }

  .id-score { font-size: 13px; font-weight: 500; }
  .id-date { font-size: 12px; color: rgba(240,237,232,0.25); font-weight: 300; }

  .id-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(1.6rem, 4vw, 2.4rem);
    font-weight: 400; line-height: 1.25;
    letter-spacing: -0.5px; margin-bottom: 1rem;
    color: #f0ede8;
  }

  .id-summary {
    font-size: 15px; color: rgba(240,237,232,0.6);
    line-height: 1.75; font-weight: 300;
  }

  .id-tabs {
    display: flex; gap: 0;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    margin: 2rem 0 0; overflow-x: auto; scrollbar-width: none;
  }
  .id-tabs::-webkit-scrollbar { display: none; }

  .id-tab {
    padding: 12px 16px; font-size: 12px; font-weight: 500;
    letter-spacing: 0.5px; border: none; cursor: pointer;
    white-space: nowrap; font-family: 'DM Sans', sans-serif;
    background: transparent; color: rgba(240,237,232,0.3);
    border-bottom: 2px solid transparent;
    position: relative; top: 1px; transition: all 0.2s;
  }
  .id-tab.active { color: #f0ede8; border-bottom-color: #c87aff; }
  .id-tab:hover:not(.active) { color: rgba(240,237,232,0.6); }

  .id-section { padding: 2rem 0; }

  .id-section-label {
    font-size: 10px; font-weight: 500; letter-spacing: 2px;
    text-transform: uppercase; color: rgba(200,168,130,0.45);
    margin-bottom: 14px;
  }

  .id-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px; padding: 1.25rem 1.5rem;
    margin-bottom: 12px;
  }

  .id-plan-item {
    display: flex; gap: 14px; align-items: flex-start;
    padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.04);
  }
  .id-plan-item:last-child { border-bottom: none; }
  .id-plan-num {
    width: 24px; height: 24px; border-radius: 50%;
    background: rgba(200,122,255,0.1); border: 1px solid rgba(200,122,255,0.2);
    color: #d4a0ff; font-size: 11px; font-weight: 600;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .id-plan-text { font-size: 14px; color: rgba(240,237,232,0.75); line-height: 1.55; font-weight: 300; padding-top: 2px; }

  .id-task-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 11px 14px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 10px; margin-bottom: 8px;
  }
  .id-task-title { font-size: 13px; color: rgba(240,237,232,0.75); font-weight: 300; }
  .id-task-meta { display: flex; gap: 8px; align-items: center; flex-shrink: 0; }
  .id-task-time { font-size: 11px; color: rgba(240,237,232,0.25); }
  .id-priority { font-size: 10px; padding: 2px 8px; border-radius: 100px; font-weight: 500; }
  .id-priority.high { background: rgba(255,100,100,0.1); color: #fca5a5; border: 1px solid rgba(255,100,100,0.2); }
  .id-priority.medium { background: rgba(100,255,180,0.08); color: #86efac; border: 1px solid rgba(100,255,180,0.15); }
  .id-priority.low { background: rgba(255,255,255,0.05); color: rgba(240,237,232,0.35); border: 1px solid rgba(255,255,255,0.08); }

  .id-var-item {
    padding: 14px; background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; margin-bottom: 8px;
    transition: border-color 0.2s;
  }
  .id-var-item:hover { border-color: rgba(200,122,255,0.2); }
  .id-var-title { font-size: 13px; font-weight: 500; color: rgba(240,237,232,0.85); margin-bottom: 4px; }
  .id-var-desc { font-size: 13px; color: rgba(240,237,232,0.4); line-height: 1.5; font-weight: 300; }

  .id-resource-item {
    display: flex; align-items: center; gap: 12px;
    padding: 12px 14px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 10px; margin-bottom: 8px;
    text-decoration: none; transition: border-color 0.2s;
  }
  .id-resource-item:hover { border-color: rgba(122,180,255,0.3); }
  .id-resource-dot { width: 6px; height: 6px; border-radius: 50%; background: rgba(122,180,255,0.5); flex-shrink: 0; }
  .id-resource-text { font-size: 13px; color: rgba(240,237,232,0.65); font-weight: 300; }

  /* transcript tab */
  .id-audio-player {
    padding: 14px 16px; background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; margin-bottom: 16px;
  }
  .id-audio-label { font-size: 11px; color: rgba(240,237,232,0.3); margin-bottom: 8px; letter-spacing: 0.5px; }
  .id-audio { width: 100%; height: 36px; accent-color: #c87aff; }
  .id-transcript-full {
    font-size: 15px; color: rgba(240,237,232,0.65); line-height: 1.85;
    font-style: italic; font-weight: 300;
    padding: 1.5rem; background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06); border-radius: 12px;
  }

  /* deep dive tab */
  .id-field { margin-bottom: 20px; }
  .id-field-label { font-size: 10px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; color: rgba(200,168,130,0.5); margin-bottom: 8px; }
  .id-field-text { font-size: 14px; color: rgba(240,237,232,0.7); line-height: 1.7; font-weight: 300; }
  .id-field-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .id-field-list li { font-size: 13px; color: rgba(240,237,232,0.65); display: flex; gap: 10px; font-weight: 300; line-height: 1.5; }
  .id-field-list li::before { content: '—'; color: rgba(200,168,130,0.35); flex-shrink: 0; }
  .id-field-obj { display: flex; flex-direction: column; gap: 8px; }
  .id-field-obj-item { padding: 10px 12px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; }
  .id-field-obj-key { font-size: 10px; color: rgba(240,237,232,0.25); text-transform: capitalize; margin-bottom: 3px; }
  .id-field-obj-val { font-size: 13px; color: rgba(240,237,232,0.7); line-height: 1.5; font-weight: 300; }

  /* prompt tab */
  .id-chat { display: flex; flex-direction: column; gap: 12px; min-height: 300px; }
  .id-chat-messages { display: flex; flex-direction: column; gap: 10px; flex: 1; }
  .id-msg { padding: 12px 14px; border-radius: 12px; font-size: 14px; line-height: 1.65; font-weight: 300; max-width: 90%; }
  .id-msg.user { background: rgba(200,122,255,0.12); border: 1px solid rgba(200,122,255,0.15); color: rgba(240,237,232,0.85); align-self: flex-end; }
  .id-msg.ai { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); color: rgba(240,237,232,0.75); align-self: flex-start; }
  .id-msg.thinking { opacity: 0.5; font-style: italic; }

  .id-chat-suggestions { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  .id-suggestion {
    font-size: 12px; padding: 6px 12px;
    background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
    border-radius: 100px; color: rgba(240,237,232,0.5);
    cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif;
  }
  .id-suggestion:hover { color: #f0ede8; border-color: rgba(200,122,255,0.3); background: rgba(200,122,255,0.08); }

  .id-chat-input-row { display: flex; gap: 8px; margin-top: 12px; }
  .id-chat-input {
    flex: 1; padding: 11px 14px;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
    border-radius: 12px; color: #f0ede8; font-size: 14px;
    font-family: 'DM Sans', sans-serif; outline: none; transition: border-color 0.2s;
  }
  .id-chat-input:focus { border-color: rgba(200,122,255,0.4); }
  .id-chat-input::placeholder { color: rgba(240,237,232,0.25); }
  .id-chat-send {
    padding: 11px 18px;
    background: linear-gradient(135deg, #c87aff, #7ab4ff);
    color: #fff; border: none; border-radius: 12px;
    font-size: 13px; font-weight: 500; cursor: pointer;
    font-family: 'DM Sans', sans-serif; transition: opacity 0.2s;
    white-space: nowrap;
  }
  .id-chat-send:hover { opacity: 0.85; }
  .id-chat-send:disabled { opacity: 0.4; cursor: not-allowed; }

  /* timeline tab */
  .id-timeline { display: flex; flex-direction: column; gap: 0; position: relative; }
  .id-timeline::before {
    content: ''; position: absolute; left: 11px; top: 8px; bottom: 8px;
    width: 1px; background: rgba(255,255,255,0.07);
  }
  .id-timeline-item { display: flex; gap: 16px; align-items: flex-start; padding-bottom: 20px; position: relative; }
  .id-timeline-dot {
    width: 23px; height: 23px; border-radius: 50%; flex-shrink: 0;
    background: rgba(200,122,255,0.15); border: 1px solid rgba(200,122,255,0.3);
    display: flex; align-items: center; justify-content: center;
    font-size: 9px; color: #d4a0ff; font-weight: 600; z-index: 1;
  }
  .id-timeline-body { flex: 1; padding-top: 2px; }
  .id-timeline-title { font-size: 14px; font-weight: 500; color: rgba(240,237,232,0.85); margin-bottom: 4px; }
  .id-timeline-meta { font-size: 12px; color: rgba(240,237,232,0.3); font-weight: 300; margin-bottom: 8px; }
  .id-cal-btns { display: flex; gap: 6px; flex-wrap: wrap; }
  .id-gcal {
    font-size: 11px; padding: 4px 12px;
    background: rgba(66,133,244,0.12); color: #7ab4ff;
    border: 1px solid rgba(66,133,244,0.2); border-radius: 100px;
    text-decoration: none; font-weight: 500; transition: all 0.2s;
  }
  .id-gcal:hover { background: rgba(66,133,244,0.2); }
  .id-ics-btn {
    font-size: 11px; padding: 4px 12px;
    background: rgba(255,255,255,0.05); color: rgba(240,237,232,0.4);
    border: 1px solid rgba(255,255,255,0.08); border-radius: 100px;
    text-decoration: none; font-weight: 400; transition: all 0.2s;
  }
  .id-ics-btn:hover { color: rgba(240,237,232,0.7); }

  /* visuals tab */
  .id-palette { display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; }
  .id-swatch { width: 48px; height: 48px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.1); }
  .id-mood-box {
    padding: 1.25rem 1.5rem; background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; margin-bottom: 20px;
  }
  .id-mood-text { font-size: 15px; color: rgba(240,237,232,0.65); line-height: 1.8; font-style: italic; font-weight: 300; }
  .id-search-terms { display: flex; flex-wrap: wrap; gap: 8px; }
  .id-search-term {
    padding: 7px 14px; background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08); border-radius: 100px;
    font-size: 12px; color: rgba(240,237,232,0.55);
    text-decoration: none; transition: all 0.2s; cursor: pointer;
  }
  .id-search-term:hover { color: #f0ede8; border-color: rgba(255,255,255,0.2); background: rgba(255,255,255,0.07); }
`

const DEEP_DIVE_SECTIONS = {
  writing: [
    { key: 'premise', label: 'Premise' },
    { key: 'protagonist', label: 'Protagonist', isObj: true },
    { key: 'themes', label: 'Themes', isList: true },
    { key: 'plot_outline', label: 'Plot Outline', isObj: true },
    { key: 'comparable_titles', label: 'Comparable Titles', isList: true },
    { key: 'target_audience', label: 'Target Audience' },
    { key: 'research_needed', label: 'Research Needed', isList: true },
  ],
  product: [
    { key: 'problem_statement', label: 'Problem Statement' },
    { key: 'target_user', label: 'Target User' },
    { key: 'mvp_features', label: 'MVP Features', isList: true },
    { key: 'monetization', label: 'Monetization', isList: true },
    { key: 'competitors', label: 'Competitors', isList: true },
    { key: 'go_to_market', label: 'Go-to-Market', isList: true },
  ],
  creative: [
    { key: 'mood_and_tone', label: 'Mood & Tone' },
    { key: 'medium', label: 'Medium' },
    { key: 'references', label: 'References', isList: true },
    { key: 'execution_steps', label: 'Execution Steps', isList: true },
    { key: 'collaborators_needed', label: 'Collaborators Needed', isList: true },
  ],
  research: [
    { key: 'core_question', label: 'Core Question' },
    { key: 'hypothesis', label: 'Hypothesis' },
    { key: 'methodology', label: 'Methodology' },
    { key: 'existing_literature', label: 'Existing Literature', isList: true },
    { key: 'gaps', label: 'Gaps in Knowledge' },
    { key: 'output_format', label: 'Output Format' },
  ],
  general: [
    { key: 'core_insight', label: 'Core Insight' },
    { key: 'why_it_matters', label: 'Why It Matters' },
    { key: 'obstacles', label: 'Obstacles', isList: true },
    { key: 'people_to_talk_to', label: 'People to Talk To', isList: true },
  ],
}

const SUGGESTIONS = {
  writing: ['What would chapter 1 look like?', 'Who is my target reader?', 'What are the key themes?', 'Give me an opening line'],
  product: ['Who are the top 3 competitors?', 'What should I build first?', 'How do I get first users?', 'What could go wrong?'],
  creative: ['What references should I look at?', 'What medium fits this best?', 'What is the core emotion?', 'How long would this take?'],
  research: ['What is the key research question?', 'What methodology should I use?', 'Where do I start?', 'Who has done similar work?'],
  general: ['What is the first step?', 'Who should I talk to?', 'What could go wrong?', 'How do I validate this?'],
}

function calendarLink(ev) {
  const title = encodeURIComponent(ev.title || 'Ideaflow session')
  const now = new Date()
  const start = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const end = new Date(now.getTime() + (ev.duration_min || 60) * 60000)
    .toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}`
}

export default function IdeaDetail({ ideaId, onBack }) {
  const [idea, setIdea] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('overview')
  const [messages, setMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [visuals, setVisuals] = useState(null)
  const [visualsLoading, setVisualsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    api.get(`/ideas/${ideaId}`)
      .then(res => setIdea(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [ideaId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (tab === 'visuals' && !visuals && idea) generateVisuals()
  }, [tab, idea])

  const generateVisuals = async () => {
    setVisualsLoading(true)
    try {
      const res = await api.post(`/ideas/${ideaId}/chat`, {
        message: `Generate visual inspiration for this idea. Return a JSON object with:
- mood: a 2-3 sentence atmospheric description of the visual mood and aesthetic
- palette: array of 5 hex color codes that fit the mood
- search_terms: array of 6 specific search terms someone could use on Pinterest/Google Images to find visual references for this idea
Return ONLY valid JSON, no extra text.`,
        idea_context: idea
      })
      try {
        const text = res.data.response
        const clean = text.replace(/```json|```/g, '').trim()
        setVisuals(JSON.parse(clean))
      } catch {
        setVisuals({
          mood: res.data.response,
          palette: ['#1a1a2e', '#16213e', '#0f3460', '#533483', '#e94560'],
          search_terms: ['mood board', 'visual inspiration', idea?.idea_type, idea?.summary?.split(' ').slice(0, 3).join(' ')]
        })
      }
    } catch (e) {
      console.error(e)
    } finally {
      setVisualsLoading(false)
    }
  }

  const sendMessage = async (text) => {
    const msg = text || chatInput
    if (!msg.trim()) return
    setChatInput('')
    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setChatLoading(true)
    try {
      const res = await api.post(`/ideas/${ideaId}/chat`, { message: msg })
      setMessages(prev => [...prev, { role: 'ai', text: res.data.response }])
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: 'Something went wrong. Try again.' }])
    } finally {
      setChatLoading(false)
    }
  }

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="id-root">
          <div className="id-gradient" /><div className="id-noise" />
          <div className="id-content" style={{ paddingTop: '4rem', textAlign: 'center', color: 'rgba(240,237,232,0.3)', fontSize: 14 }}>
            Loading...
          </div>
        </div>
      </>
    )
  }

  if (!idea) return null

  const score = Math.round((idea.viability_score || 0) * 100)
  const scoreColor = score > 70 ? '#86efac' : score > 40 ? '#fcd34d' : '#fca5a5'
  const structured = idea.structured_output || idea.detailed_output || {}
  const tabs = ['overview', 'transcript', 'deep dive', 'prompt', 'timeline', 'visuals']
  const suggestions = SUGGESTIONS[idea.idea_type] || SUGGESTIONS.general
  const deepFields = DEEP_DIVE_SECTIONS[idea.idea_type] || DEEP_DIVE_SECTIONS.general

  return (
    <>
      <style>{styles}</style>
      <div className="id-root">
        <div className="id-gradient" />
        <div className="id-noise" />
        <div className="id-content">

          <nav className="id-nav">
            <button className="id-back" onClick={onBack}>← My ideas</button>
            <span className="id-logo">ideaflow</span>
          </nav>

          {/* hero */}
          <div className="id-hero">
            <div className="id-hero-meta">
              <span className="id-type-pill">{idea.idea_type}</span>
              <span className="id-score" style={{ color: scoreColor }}>{score}% viable</span>
              <span className="id-date">
                {new Date(idea.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            <h1 className="id-title">
              {structured.premise || structured.problem_statement || structured.core_insight || structured.core_question || idea.summary?.split('.')[0] || 'Untitled idea'}
            </h1>
            <p className="id-summary">{idea.summary}</p>
          </div>

          {/* tabs */}
          <div className="id-tabs">
            {tabs.map(t => (
              <button key={t} className={`id-tab ${tab === t ? 'active' : ''}`}
                onClick={() => setTab(t)} style={{ textTransform: 'capitalize' }}>
                {t}
              </button>
            ))}
          </div>

          {/* overview tab */}
          {tab === 'overview' && (
            <div className="id-section">
              {idea.plan?.length > 0 && (
                <>
                  <div className="id-section-label">Plan</div>
                  <div className="id-card" style={{ marginBottom: 20 }}>
                    {idea.plan.map((step, i) => (
                      <div key={i} className="id-plan-item">
                        <span className="id-plan-num">{i + 1}</span>
                        <span className="id-plan-text">{step}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {idea.tasks?.length > 0 && (
                <>
                  <div className="id-section-label">Tasks</div>
                  <div style={{ marginBottom: 20 }}>
                    {idea.tasks.map((task, i) => (
                      <div key={i} className="id-task-row">
                        <span className="id-task-title">{task.title}</span>
                        <div className="id-task-meta">
                          <span className="id-task-time">{task.est_minutes}m</span>
                          <span className={`id-priority ${task.priority}`}>{task.priority}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {idea.variations?.length > 0 && (
                <>
                  <div className="id-section-label">Variations</div>
                  <div style={{ marginBottom: 20 }}>
                    {idea.variations.map((v, i) => (
                      <div key={i} className="id-var-item">
                        <div className="id-var-title">{v.title}</div>
                        <div className="id-var-desc">{v.description}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {idea.resources?.length > 0 && (
                <>
                  <div className="id-section-label">Resources & Links</div>
                  <div>
                    {idea.resources.map((r, i) => (
                      <a key={i} className="id-resource-item"
                        href={`https://www.google.com/search?q=${encodeURIComponent(r)}`}
                        target="_blank" rel="noreferrer">
                        <div className="id-resource-dot" />
                        <span className="id-resource-text">{r}</span>
                        <span style={{ marginLeft: 'auto', fontSize: 11, color: 'rgba(240,237,232,0.2)' }}>↗</span>
                      </a>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* transcript tab */}
          {tab === 'transcript' && (
            <div className="id-section">
              {idea.memos?.length > 0 && (
                <>
                  <div className="id-section-label">Voice memo thread ({idea.memos.length + 1} memos)</div>
                  {[{ transcript: idea.transcript, created_at: idea.created_at }, ...idea.memos].map((memo, i) => (
                    <div key={i} style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 11, color: 'rgba(200,168,130,0.4)', marginBottom: 6, letterSpacing: '0.5px' }}>
                        Memo {i + 1} · {new Date(memo.created_at).toLocaleDateString()}
                      </div>
                      <div className="id-transcript-full">"{memo.transcript}"</div>
                    </div>
                  ))}
                </>
              )}

              {!idea.memos?.length && (
                <>
                  <div className="id-section-label">Original transcript</div>
                  <div className="id-transcript-full">"{idea.transcript}"</div>
                </>
              )}

              {idea.thread_summary && (
                <div style={{ marginTop: 20 }}>
                  <div className="id-section-label">Evolution summary</div>
                  <div className="id-card">
                    <p style={{ fontSize: 14, color: 'rgba(240,237,232,0.65)', lineHeight: 1.75, fontWeight: 300 }}>
                      {idea.thread_summary}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* deep dive tab */}
          {tab === 'deep dive' && (
            <div className="id-section">
              {deepFields.map(({ key, label, isList, isObj }) => {
                const val = structured[key]
                if (!val) return null
                return (
                  <div key={key} className="id-field">
                    <div className="id-field-label">{label}</div>
                    {isList && Array.isArray(val) ? (
                      <ul className="id-field-list">
                        {val.map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    ) : isObj && typeof val === 'object' ? (
                      <div className="id-field-obj">
                        {Object.entries(val).map(([k, v]) => (
                          <div key={k} className="id-field-obj-item">
                            <div className="id-field-obj-key">{k.replace(/_/g, ' ')}</div>
                            <div className="id-field-obj-val">{typeof v === 'string' ? v : JSON.stringify(v)}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="id-field-text">{val}</p>
                    )}
                  </div>
                )
              })}
              {structured.resources && (
                <div className="id-field">
                  <div className="id-field-label">Resources</div>
                  <ul className="id-field-list">
                    {structured.resources.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              )}
              {structured.research_angles && (
                <div className="id-field">
                  <div className="id-field-label">Research Angles</div>
                  <ul className="id-field-list">
                    {structured.research_angles.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* prompt tab */}
          {tab === 'prompt' && (
            <div className="id-section">
              <div className="id-section-label">Ask anything about this idea</div>

              <div className="id-chat-suggestions">
                {suggestions.map((s, i) => (
                  <button key={i} className="id-suggestion"
                    onClick={() => sendMessage(s)}>
                    {s}
                  </button>
                ))}
              </div>

              <div className="id-chat">
                <div className="id-chat-messages">
                  {messages.length === 0 && (
                    <p style={{ fontSize: 13, color: 'rgba(240,237,232,0.25)', fontWeight: 300, fontStyle: 'italic' }}>
                      Ask a question or tap a suggestion above to develop your idea further...
                    </p>
                  )}
                  {messages.map((m, i) => (
                    <div key={i} className={`id-msg ${m.role}`}>
                      {m.text}
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="id-msg ai thinking">thinking...</div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="id-chat-input-row">
                  <input
                    className="id-chat-input"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Ask about this idea..."
                    onKeyDown={e => e.key === 'Enter' && !chatLoading && sendMessage()}
                  />
                  <button className="id-chat-send"
                    onClick={() => sendMessage()}
                    disabled={chatLoading || !chatInput.trim()}>
                    Send
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* timeline tab */}
          {tab === 'timeline' && (
            <div className="id-section">
              <div className="id-section-label">Work timeline</div>
              <div className="id-timeline">
                {idea.calendar_events?.map((ev, i) => (
                  <div key={i} className="id-timeline-item">
                    <div className="id-timeline-dot">{i + 1}</div>
                    <div className="id-timeline-body">
                      <div className="id-timeline-title">{ev.title}</div>
                      <div className="id-timeline-meta">
                        {ev.duration_min} min · best in the {ev.ideal_time}
                      </div>
                      <div className="id-cal-btns">
                        <a href={calendarLink(ev)} target="_blank" rel="noreferrer" className="id-gcal">
                          Google Calendar
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 24 }}>
                <div className="id-section-label">Task timeline</div>
                <div className="id-timeline">
                  {idea.tasks?.map((task, i) => (
                    <div key={i} className="id-timeline-item">
                      <div className="id-timeline-dot" style={{
                        background: task.priority === 'high' ? 'rgba(255,100,100,0.15)' : 'rgba(200,122,255,0.1)',
                        borderColor: task.priority === 'high' ? 'rgba(255,100,100,0.3)' : 'rgba(200,122,255,0.2)',
                        color: task.priority === 'high' ? '#fca5a5' : '#d4a0ff',
                      }}>{i + 1}</div>
                      <div className="id-timeline-body">
                        <div className="id-timeline-title">{task.title}</div>
                        <div className="id-timeline-meta">{task.est_minutes} min · {task.priority} priority</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <a href={`http://localhost:8000/api/ideas/${idea.id}/export.ics`}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  padding: '12px', background: 'rgba(255,255,255,0.03)',
                  border: '1px dashed rgba(255,255,255,0.1)', borderRadius: 12,
                  fontSize: 13, color: 'rgba(240,237,232,0.4)', textDecoration: 'none',
                  marginTop: 20, transition: 'all 0.2s', fontWeight: 300 }}
                onMouseEnter={e => e.currentTarget.style.color = 'rgba(240,237,232,0.7)'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(240,237,232,0.4)'}>
                ⬇ Download all events (.ics) — Apple Calendar, Outlook, any app
              </a>
            </div>
          )}

          {/* visuals tab */}
          {tab === 'visuals' && (
            <div className="id-section">
              {visualsLoading && (
                <p style={{ fontSize: 13, color: 'rgba(240,237,232,0.3)', fontStyle: 'italic', fontWeight: 300 }}>
                  Generating visual inspiration...
                </p>
              )}

              {visuals && !visualsLoading && (
                <>
                  <div className="id-section-label">Mood & atmosphere</div>
                  <div className="id-mood-box">
                    <p className="id-mood-text">{visuals.mood}</p>
                  </div>

                  {visuals.palette?.length > 0 && (
                    <>
                      <div className="id-section-label">Color palette</div>
                      <div className="id-palette">
                        {visuals.palette.map((color, i) => (
                          <div key={i} title={color}>
                            <div className="id-swatch" style={{ background: color }} />
                            <div style={{ fontSize: 10, color: 'rgba(240,237,232,0.25)', textAlign: 'center', marginTop: 4 }}>
                              {color}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {visuals.search_terms?.length > 0 && (
                    <>
                      <div className="id-section-label" style={{ marginTop: 20 }}>Visual references — search these</div>
                      <div className="id-search-terms">
                        {visuals.search_terms.filter(Boolean).map((term, i) => (
                          <a key={i} className="id-search-term"
                            href={`https://www.pinterest.com/search/pins/?q=${encodeURIComponent(term)}`}
                            target="_blank" rel="noreferrer">
                            {term} ↗
                          </a>
                        ))}
                      </div>
                      <p style={{ fontSize: 12, color: 'rgba(240,237,232,0.2)', marginTop: 12, fontWeight: 300 }}>
                        Opens Pinterest search for each term
                      </p>
                    </>
                  )}
                </>
              )}
            </div>
          )}

        </div>
      </div>
    </>
  )
}