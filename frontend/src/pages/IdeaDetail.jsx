import { useState, useEffect, useRef } from 'react'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8000/api' })

const TYPE_THEMES = {
  writing: {
    gradient: 'linear-gradient(135deg, #2d1b4e 0%, #1a0a2e 40%, #0d0d1a 100%)',
    accent: '#c87aff',
    pattern: 'circles',
    palette: ['#2d1b4e', '#c87aff', '#9b4dff', '#6b2fa0', '#f0e6ff'],
  },
  product: {
    gradient: 'linear-gradient(135deg, #0a1628 0%, #0d2444 40%, #0a1628 100%)',
    accent: '#7ab4ff',
    pattern: 'grid',
    palette: ['#0a1628', '#7ab4ff', '#4d8fff', '#2563eb', '#e0eeff'],
  },
  creative: {
    gradient: 'linear-gradient(135deg, #2d1500 0%, #3d1f00 40%, #1a0d00 100%)',
    accent: '#ffb07a',
    pattern: 'waves',
    palette: ['#2d1500', '#ffb07a', '#ff8c42', '#e05c00', '#fff0e0'],
  },
  research: {
    gradient: 'linear-gradient(135deg, #001a12 0%, #002d1f 40%, #001a12 100%)',
    accent: '#7affb4',
    pattern: 'dots',
    palette: ['#001a12', '#7affb4', '#4dffaa', '#00cc77', '#e0fff0'],
  },
  general: {
    gradient: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 40%, #1a1a1a 100%)',
    accent: '#f0ede8',
    pattern: 'lines',
    palette: ['#1a1a1a', '#f0ede8', '#c8c4bc', '#8a8680', '#ffffff'],
  },
}

const PATTERNS = {
  circles: (accent) => `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><circle cx='30' cy='30' r='20' fill='none' stroke='${encodeURIComponent(accent)}' stroke-width='1'/><circle cx='30' cy='30' r='10' fill='none' stroke='${encodeURIComponent(accent)}' stroke-width='0.5'/></svg>`,
  grid: (accent) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><path d='M 40 0 L 0 0 0 40' fill='none' stroke='${encodeURIComponent(accent)}' stroke-width='0.5'/></svg>`,
  waves: (accent) => `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='20'><path d='M0 10 Q20 0 40 10 Q60 20 80 10' fill='none' stroke='${encodeURIComponent(accent)}' stroke-width='1'/></svg>`,
  dots: (accent) => `<svg xmlns='http://www.w3.org/2000/svg' width='30' height='30'><circle cx='15' cy='15' r='2' fill='${encodeURIComponent(accent)}'/></svg>`,
  lines: (accent) => `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><path d='M0 40 L40 0' fill='none' stroke='${encodeURIComponent(accent)}' stroke-width='0.5'/></svg>`,
}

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
  writing: ['What would chapter 1 look like?', 'Who is my target reader?', 'Give me an opening line', 'What are the key themes?'],
  product: ['Who are the top 3 competitors?', 'What should I build first?', 'How do I get first users?', 'What could go wrong?'],
  creative: ['What references should I look at?', 'What medium fits this best?', 'What is the core emotion?', 'How long would this take?'],
  research: ['What is the key research question?', 'What methodology should I use?', 'Where do I start?', 'Who has done similar work?'],
  general: ['What is the first step?', 'Who should I talk to?', 'What could go wrong?', 'How do I validate this?'],
}

function calendarLink(ev) {
  const title = encodeURIComponent(ev.title || 'Ideaflow session')
  const now = new Date()
  const start = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const end = new Date(now.getTime() + (ev.duration_min || 60) * 60000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}`
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .id-root { min-height: 100vh; font-family: 'DM Sans', sans-serif; background: #0d0d0f; color: #f0ede8; }

  .id-noise { position: fixed; inset: 0; z-index: 1; opacity: 0.035; pointer-events: none;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E"); }

.id-nav { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 3rem; border-bottom: 1px solid rgba(255,255,255,0.06); position: sticky; top: 0; z-index: 10; background: rgba(13,13,15,0.9); backdrop-filter: blur(20px); }
  .id-back { display: flex; align-items: center; gap: 8px; font-size: 13px; color: rgba(240,237,232,0.4); background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: color 0.2s; padding: 0; }
  .id-back:hover { color: #f0ede8; }
  .id-logo { font-family: 'Playfair Display', serif; font-size: 1.2rem; font-style: italic; background: linear-gradient(135deg, #f0ede8, #c8a882); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

  /* visual hero */
  .id-visual-hero { position: relative; overflow: hidden; padding: 4rem 0 3rem; }
  .id-visual-bg { position: absolute; inset: 0; z-index: 0; }
  .id-visual-pattern { position: absolute; inset: 0; z-index: 1; opacity: 0.08; background-repeat: repeat; }
  .id-visual-fade { position: absolute; bottom: 0; left: 0; right: 0; height: 80px; z-index: 2; background: linear-gradient(to bottom, transparent, #0d0d0f); }
  .id-hero-content { position: relative; z-index: 3; max-width: 800px; margin: 0 2rem; }
  .id-hero-meta { display: flex; align-items: center; gap: 10px; margin-bottom: 1.25rem; flex-wrap: wrap; }
  .id-type-pill { font-size: 10px; font-weight: 500; letter-spacing: 1.5px; text-transform: uppercase; padding: 4px 14px; border-radius: 100px; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.2); color: rgba(255,255,255,0.9); backdrop-filter: blur(10px); }
  .id-score { font-size: 13px; font-weight: 500; }
  .id-date { font-size: 12px; color: rgba(255,255,255,0.4); font-weight: 300; }
  .id-title { font-family: 'Playfair Display', serif; font-size: clamp(1.8rem, 4vw, 3rem); font-weight: 400; line-height: 1.2; letter-spacing: -0.5px; margin-bottom: 1rem; color: #fff; text-shadow: 0 2px 20px rgba(0,0,0,0.5); }
  .id-summary { font-size: 16px; color: rgba(255,255,255,0.6); line-height: 1.8; font-weight: 300; max-width: 640px; }
  .id-audio-hero { margin-top: 1.75rem; padding: 14px 18px; background: rgba(0,0,0,0.35); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; max-width: 480px; }
  .id-audio-hero-label { font-size: 11px; color: rgba(255,255,255,0.35); margin-bottom: 8px; letter-spacing: 0.5px; }

  /* palette strip */
  .id-palette-strip { display: flex; height: 3px; }
  .id-palette-swatch { flex: 1; }

  /* main layout — sidebar + content */
  .id-layout { display: flex; min-height: calc(100vh - 200px); position: relative; z-index: 2; }

  .id-sidebar { width: 220px; flex-shrink: 0; padding: 2rem 0 2rem 3rem; position: sticky; top: 60px; height: fit-content; }
  .id-sidebar-tab { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 14px; font-size: 13px; font-weight: 400; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; background: transparent; color: rgba(240,237,232,0.35); border-radius: 10px; transition: all 0.15s; text-align: left; margin-bottom: 2px; text-transform: capitalize; letter-spacing: 0.2px; }
  .id-sidebar-tab:hover { color: rgba(240,237,232,0.7); background: rgba(255,255,255,0.04); }
  .id-sidebar-tab.active { color: #f0ede8; background: rgba(255,255,255,0.07); font-weight: 500; }
  .id-sidebar-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: 0.5; flex-shrink: 0; }
  .id-sidebar-tab.active .id-sidebar-dot { opacity: 1; }

  .id-main { flex: 1; padding: 2.5rem 4rem 2.5rem 2rem; max-width: 100%; }

  .id-section-title { font-family: 'Playfair Display', serif; font-size: 1.6rem; font-weight: 400; color: #f0ede8; margin-bottom: 0.5rem; letter-spacing: -0.3px; }
  .id-section-sub { font-size: 13px; color: rgba(240,237,232,0.35); font-weight: 300; margin-bottom: 2rem; line-height: 1.5; }

  .id-section-label { font-size: 10px; font-weight: 500; letter-spacing: 2px; text-transform: uppercase; color: rgba(200,168,130,0.45); margin-bottom: 14px; margin-top: 2rem; }
  .id-section-label:first-child { margin-top: 0; }

  /* cards */
  .id-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 14px; padding: 1.5rem; margin-bottom: 14px; }

  /* plan */
  .id-plan-item { display: flex; gap: 16px; align-items: flex-start; padding: 14px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
  .id-plan-item:last-child { border-bottom: none; padding-bottom: 0; }
  .id-plan-num { width: 28px; height: 28px; border-radius: 50%; font-size: 12px; font-weight: 600; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .id-plan-text { font-size: 14px; color: rgba(240,237,232,0.8); line-height: 1.6; font-weight: 300; padding-top: 4px; }

  /* tasks grid */
  .id-tasks-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 10px; margin-bottom: 14px; }
  @media (max-width: 600px) { .id-tasks-grid { grid-template-columns: 1fr; } }
  .id-task-card { padding: 14px 16px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; }
  .id-task-title { font-size: 13px; color: rgba(240,237,232,0.8); font-weight: 400; margin-bottom: 10px; line-height: 1.4; }
  .id-task-footer { display: flex; align-items: center; justify-content: space-between; }
  .id-task-time { font-size: 11px; color: rgba(240,237,232,0.25); }
  .id-priority { font-size: 10px; padding: 2px 8px; border-radius: 100px; font-weight: 500; }
  .id-priority.high { background: rgba(255,100,100,0.1); color: #fca5a5; border: 1px solid rgba(255,100,100,0.2); }
  .id-priority.medium { background: rgba(100,255,180,0.08); color: #86efac; border: 1px solid rgba(100,255,180,0.15); }
  .id-priority.low { background: rgba(255,255,255,0.05); color: rgba(240,237,232,0.35); border: 1px solid rgba(255,255,255,0.08); }

  /* variations grid */
  .id-vars-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }
  @media (max-width: 600px) { .id-vars-grid { grid-template-columns: 1fr; } }
  .id-var-card { padding: 16px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; transition: border-color 0.2s; }
  .id-var-card:hover { border-color: rgba(200,122,255,0.25); }
  .id-var-title { font-size: 13px; font-weight: 500; color: rgba(240,237,232,0.85); margin-bottom: 6px; }
  .id-var-desc { font-size: 13px; color: rgba(240,237,232,0.4); line-height: 1.55; font-weight: 300; }

  /* resources */
  .id-resources-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 8px; }
  @media (max-width: 600px) { .id-resources-grid { grid-template-columns: 1fr; } }
  .id-resource-item { display: flex; align-items: center; gap: 10px; padding: 12px 14px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; text-decoration: none; transition: border-color 0.2s; }
  .id-resource-item:hover { border-color: rgba(122,180,255,0.3); }
  .id-resource-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
  .id-resource-text { font-size: 12px; color: rgba(240,237,232,0.65); font-weight: 300; line-height: 1.4; }

  /* transcript */
  .id-transcript-full { font-size: 15px; color: rgba(240,237,232,0.65); line-height: 1.9; font-style: italic; font-weight: 300; padding: 1.75rem; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; }
  .id-memo-wrap { margin-bottom: 20px; }
  .id-memo-label { font-size: 11px; color: rgba(200,168,130,0.4); margin-bottom: 8px; letter-spacing: 0.5px; }
  .id-audio-card { padding: 12px 16px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; margin-bottom: 10px; }
  .id-audio-label { font-size: 11px; color: rgba(240,237,232,0.3); margin-bottom: 6px; }

  /* deep dive */
  .id-fields-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
  @media (max-width: 600px) { .id-fields-grid { grid-template-columns: 1fr; } }
  .id-field { padding: 16px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; }
  .id-field.full { grid-column: 1 / -1; }
  .id-field-label { font-size: 10px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; color: rgba(200,168,130,0.5); margin-bottom: 10px; }
  .id-field-text { font-size: 14px; color: rgba(240,237,232,0.7); line-height: 1.7; font-weight: 300; }
  .id-field-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 7px; }
  .id-field-list li { font-size: 13px; color: rgba(240,237,232,0.65); display: flex; gap: 10px; font-weight: 300; line-height: 1.5; }
  .id-field-list li::before { content: '—'; color: rgba(200,168,130,0.35); flex-shrink: 0; }
  .id-field-obj { display: flex; flex-direction: column; gap: 8px; }
  .id-field-obj-item { padding: 10px 12px; background: rgba(255,255,255,0.03); border-radius: 8px; }
  .id-field-obj-key { font-size: 10px; color: rgba(240,237,232,0.25); text-transform: capitalize; margin-bottom: 3px; }
  .id-field-obj-val { font-size: 13px; color: rgba(240,237,232,0.7); line-height: 1.5; font-weight: 300; }

  /* prompt / chat */
  .id-chat-wrap { display: flex; flex-direction: column; gap: 0; }
  .id-chat-suggestions { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
  .id-suggestion { font-size: 12px; padding: 7px 14px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 100px; color: rgba(240,237,232,0.5); cursor: pointer; transition: all 0.2s; font-family: 'DM Sans', sans-serif; }
  .id-suggestion:hover { color: #f0ede8; border-color: rgba(200,122,255,0.3); background: rgba(200,122,255,0.08); }
  .id-chat-messages { display: flex; flex-direction: column; gap: 12px; min-height: 200px; margin-bottom: 16px; }
  .id-msg { padding: 14px 16px; border-radius: 14px; font-size: 14px; line-height: 1.7; font-weight: 300; max-width: 85%; }
  .id-msg.user { background: rgba(200,122,255,0.12); border: 1px solid rgba(200,122,255,0.15); color: rgba(240,237,232,0.85); align-self: flex-end; }
  .id-msg.ai { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); color: rgba(240,237,232,0.75); align-self: flex-start; }
  .id-msg.thinking { opacity: 0.5; font-style: italic; }
  .id-chat-input-row { display: flex; gap: 8px; }
  .id-chat-input { flex: 1; padding: 12px 16px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; color: #f0ede8; font-size: 14px; font-family: 'DM Sans', sans-serif; outline: none; transition: border-color 0.2s; }
  .id-chat-input:focus { border-color: rgba(200,122,255,0.4); }
  .id-chat-input::placeholder { color: rgba(240,237,232,0.25); }
  .id-chat-send { padding: 12px 20px; border: none; border-radius: 12px; font-size: 13px; font-weight: 500; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: opacity 0.2s; white-space: nowrap; color: #fff; }
  .id-chat-send:disabled { opacity: 0.4; cursor: not-allowed; }

  /* timeline */
  .id-timeline { display: flex; flex-direction: column; gap: 0; position: relative; padding-left: 20px; }
  .id-timeline::before { content: ''; position: absolute; left: 9px; top: 14px; bottom: 14px; width: 1px; background: rgba(255,255,255,0.07); }
  .id-timeline-item { display: flex; gap: 18px; align-items: flex-start; padding-bottom: 24px; position: relative; }
  .id-timeline-dot { width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 700; z-index: 1; margin-left: -20px; }
  .id-timeline-body { flex: 1; padding: 14px 16px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; }
  .id-timeline-title { font-size: 14px; font-weight: 500; color: rgba(240,237,232,0.85); margin-bottom: 4px; }
  .id-timeline-meta { font-size: 12px; color: rgba(240,237,232,0.3); font-weight: 300; margin-bottom: 10px; }
  .id-gcal { font-size: 11px; padding: 4px 12px; background: rgba(66,133,244,0.12); color: #7ab4ff; border: 1px solid rgba(66,133,244,0.2); border-radius: 100px; text-decoration: none; font-weight: 500; transition: all 0.2s; }
  .id-gcal:hover { background: rgba(66,133,244,0.2); }
  .id-ics-link { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 14px; background: rgba(255,255,255,0.03); border: 1px dashed rgba(255,255,255,0.1); border-radius: 12px; font-size: 13px; color: rgba(240,237,232,0.4); text-decoration: none; margin-top: 16px; transition: all 0.2s; font-weight: 300; }
  .id-ics-link:hover { color: rgba(240,237,232,0.7); }

  /* visuals */
  .id-palette-row { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 24px; }
  .id-swatch-wrap { display: flex; flex-direction: column; align-items: center; gap: 5px; }
  .id-swatch { width: 56px; height: 56px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); }
  .id-swatch-hex { font-size: 9px; color: rgba(240,237,232,0.25); }
  .id-mood-box { padding: 1.5rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 14px; margin-bottom: 24px; }
  .id-mood-text { font-size: 15px; color: rgba(240,237,232,0.65); line-height: 1.85; font-style: italic; font-weight: 300; }
  .id-search-terms { display: flex; flex-wrap: wrap; gap: 8px; }
  .id-search-term { padding: 8px 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 100px; font-size: 12px; color: rgba(240,237,232,0.55); text-decoration: none; transition: all 0.2s; }
  .id-search-term:hover { color: #f0ede8; border-color: rgba(255,255,255,0.2); }
`

const TAB_ICONS = {
  overview: '◈',
  transcript: '◎',
  'deep dive': '◉',
  prompt: '◌',
  timeline: '◷',
  visuals: '◑',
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
        message: `Generate visual inspiration for this idea. Return a JSON object with exactly:
- mood: 2-3 sentence atmospheric description
- palette: array of 5 hex color codes (include #)
- search_terms: array of 6 specific Pinterest/Google Images search terms
Return ONLY valid JSON, no markdown.`,
      })
      try {
        const clean = res.data.response.replace(/```json|```/g, '').trim()
        setVisuals(JSON.parse(clean))
      } catch {
        const theme = TYPE_THEMES[idea?.idea_type] || TYPE_THEMES.general
        setVisuals({ mood: res.data.response?.slice(0, 300), palette: theme.palette, search_terms: [idea?.idea_type + ' aesthetic', idea?.summary?.split(' ').slice(0, 3).join(' ')] })
      }
    } catch (e) { console.error(e) }
    finally { setVisualsLoading(false) }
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
      setMessages(prev => [...prev, { role: 'ai', text: 'Something went wrong.' }])
    } finally { setChatLoading(false) }
  }

  if (loading) return (
    <>
      <style>{styles}</style>
      <div className="id-root" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <p style={{ color: 'rgba(240,237,232,0.3)', fontSize: 14 }}>Loading...</p>
      </div>
    </>
  )

  if (!idea) return null

  const theme = TYPE_THEMES[idea.idea_type] || TYPE_THEMES.general
  const patternSvg = PATTERNS[theme.pattern](theme.accent)
  const patternUrl = `url("data:image/svg+xml,${patternSvg}")`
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
        <div className="id-noise" />

        <nav className="id-nav">
          <button className="id-back" onClick={onBack}>← My ideas</button>
          <span className="id-logo">ideaflow</span>
        </nav>

        {/* visual hero */}
        <div className="id-visual-hero">
          <div className="id-visual-bg" style={{ background: theme.gradient }} />
          <div className="id-visual-pattern" style={{ backgroundImage: patternUrl }} />
          <div className="id-visual-fade" />
          <div className="id-hero-content">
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

            {idea.audio_url && (
              <div className="id-audio-hero">
                <div className="id-audio-hero-label">🎙 Original voice recording</div>
                <audio controls src={idea.audio_url} style={{ width: '100%', height: 36 }} />
              </div>
            )}
          </div>
        </div>

        {/* palette strip */}
        <div className="id-palette-strip">
          {theme.palette.map((c, i) => (
            <div key={i} className="id-palette-swatch" style={{ background: c }} />
          ))}
        </div>

        {/* sidebar + content layout */}
        <div className="id-layout">

          <div className="id-sidebar">
            {tabs.map(t => (
              <button key={t} className={`id-sidebar-tab ${tab === t ? 'active' : ''}`}
                onClick={() => setTab(t)}
                style={tab === t ? { borderLeft: `2px solid ${theme.accent}`, paddingLeft: 12 } : {}}>
                <span className="id-sidebar-dot" style={tab === t ? { background: theme.accent } : {}} />
                {t}
              </button>
            ))}
          </div>

          <div className="id-main">

            {/* OVERVIEW */}
            {tab === 'overview' && (
              <div>
                <h2 className="id-section-title">Overview</h2>
                <p className="id-section-sub">Your structured plan, tasks, and variations at a glance.</p>

                {idea.plan?.length > 0 && (
                  <>
                    <div className="id-section-label">Action plan</div>
                    <div className="id-card">
                      {idea.plan.map((step, i) => (
                        <div key={i} className="id-plan-item">
                          <span className="id-plan-num" style={{ background: `${theme.accent}18`, border: `1px solid ${theme.accent}33`, color: theme.accent }}>{i + 1}</span>
                          <span className="id-plan-text">{step}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {idea.tasks?.length > 0 && (
                  <>
                    <div className="id-section-label">Tasks</div>
                    <div className="id-tasks-grid">
                      {idea.tasks.map((task, i) => (
                        <div key={i} className="id-task-card">
                          <div className="id-task-title">{task.title}</div>
                          <div className="id-task-footer">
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
                    <div className="id-vars-grid">
                      {idea.variations.map((v, i) => (
                        <div key={i} className="id-var-card">
                          <div className="id-var-title">{v.title}</div>
                          <div className="id-var-desc">{v.description}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {idea.resources?.length > 0 && (
                  <>
                    <div className="id-section-label">Resources & links</div>
                    <div className="id-resources-grid">
                      {idea.resources.map((r, i) => (
                        <a key={i} className="id-resource-item"
                          href={`https://www.google.com/search?q=${encodeURIComponent(r)}`}
                          target="_blank" rel="noreferrer">
                          <div className="id-resource-dot" style={{ background: theme.accent }} />
                          <span className="id-resource-text">{r}</span>
                          <span style={{ marginLeft: 'auto', fontSize: 11, color: 'rgba(240,237,232,0.2)', flexShrink: 0 }}>↗</span>
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* TRANSCRIPT */}
            {tab === 'transcript' && (
              <div>
                <h2 className="id-section-title">Transcript</h2>
                <p className="id-section-sub">Your original voice recording and transcribed text.</p>

                {idea.audio_url && (
                  <>
                    <div className="id-section-label">Voice recording</div>
                    <div className="id-audio-card" style={{ marginBottom: 20 }}>
                      <div className="id-audio-label">🎙 Original recording</div>
                      <audio controls src={idea.audio_url} style={{ width: '100%', height: 36, accentColor: theme.accent }} />
                    </div>
                  </>
                )}

                {idea.memos?.length > 0 ? (
                  <>
                    <div className="id-section-label">Voice memo thread ({idea.memos.length + 1} memos)</div>
                    {[{ transcript: idea.transcript, created_at: idea.created_at, audio_url: idea.audio_url }, ...idea.memos].map((memo, i) => (
                      <div key={i} className="id-memo-wrap">
                        <div className="id-memo-label">
                          Memo {i + 1} · {new Date(memo.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                        {memo.audio_url && (
                          <div className="id-audio-card">
                            <audio controls src={memo.audio_url} style={{ width: '100%', height: 32, accentColor: theme.accent }} />
                          </div>
                        )}
                        <div className="id-transcript-full">"{memo.transcript}"</div>
                      </div>
                    ))}
                  </>
                ) : (
                  <>
                    <div className="id-section-label">Original transcript</div>
                    <div className="id-transcript-full">"{idea.transcript}"</div>
                  </>
                )}

                {idea.thread_summary && (
                  <>
                    <div className="id-section-label" style={{ marginTop: 24 }}>Evolution summary</div>
                    <div className="id-card">
                      <p style={{ fontSize: 14, color: 'rgba(240,237,232,0.65)', lineHeight: 1.8, fontWeight: 300 }}>
                        {idea.thread_summary}
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* DEEP DIVE */}
            {tab === 'deep dive' && (
              <div>
                <h2 className="id-section-title">Deep dive</h2>
                <p className="id-section-sub">Type-specific analysis and detailed breakdown of your idea.</p>

                <div className="id-fields-grid">
                  {deepFields.map(({ key, label, isList, isObj }) => {
                    const val = structured[key]
                    if (!val) return null
                    const isLong = isObj || (isList && Array.isArray(val) && val.length > 3)
                    return (
                      <div key={key} className={`id-field ${isLong ? 'full' : ''}`}>
                        <div className="id-field-label">{label}</div>
                        {isList && Array.isArray(val) ? (
                          <ul className="id-field-list">{val.map((item, i) => <li key={i}>{item}</li>)}</ul>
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
                    <div className="id-field full">
                      <div className="id-field-label">Resources</div>
                      <ul className="id-field-list">{structured.resources.map((r, i) => <li key={i}>{r}</li>)}</ul>
                    </div>
                  )}
                  {structured.research_angles && (
                    <div className="id-field full">
                      <div className="id-field-label">Research Angles</div>
                      <ul className="id-field-list">{structured.research_angles.map((r, i) => <li key={i}>{r}</li>)}</ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PROMPT */}
            {tab === 'prompt' && (
              <div>
                <h2 className="id-section-title">Ask about this idea</h2>
                <p className="id-section-sub">Chat with AI to develop, refine, or explore your idea further.</p>

                <div className="id-chat-suggestions">
                  {suggestions.map((s, i) => (
                    <button key={i} className="id-suggestion" onClick={() => sendMessage(s)}>{s}</button>
                  ))}
                </div>

                <div className="id-chat-wrap">
                  <div className="id-chat-messages">
                    {messages.length === 0 && (
                      <p style={{ fontSize: 13, color: 'rgba(240,237,232,0.25)', fontStyle: 'italic', fontWeight: 300 }}>
                        Tap a suggestion or ask anything...
                      </p>
                    )}
                    {messages.map((m, i) => (
                      <div key={i} className={`id-msg ${m.role}`}>{m.text}</div>
                    ))}
                    {chatLoading && <div className="id-msg ai thinking">thinking...</div>}
                    <div ref={messagesEndRef} />
                  </div>
                  <div className="id-chat-input-row">
                    <input className="id-chat-input" value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      placeholder="Ask about this idea..."
                      onKeyDown={e => e.key === 'Enter' && !chatLoading && sendMessage()} />
                    <button className="id-chat-send"
                      style={{ background: `linear-gradient(135deg, ${theme.accent}, #7ab4ff)` }}
                      onClick={() => sendMessage()}
                      disabled={chatLoading || !chatInput.trim()}>
                      Send
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TIMELINE */}
            {tab === 'timeline' && (
              <div>
                <h2 className="id-section-title">Timeline</h2>
                <p className="id-section-sub">Suggested calendar events and task schedule to bring this idea to life.</p>

                {idea.calendar_events?.length > 0 && (
                  <>
                    <div className="id-section-label">Calendar events</div>
                    <div className="id-timeline">
                      {idea.calendar_events.map((ev, i) => (
                        <div key={i} className="id-timeline-item">
                          <div className="id-timeline-dot" style={{ background: `${theme.accent}20`, border: `1px solid ${theme.accent}44`, color: theme.accent }}>{i + 1}</div>
                          <div className="id-timeline-body">
                            <div className="id-timeline-title">{ev.title}</div>
                            <div className="id-timeline-meta">{ev.duration_min} min · best in the {ev.ideal_time}</div>
                            <a href={calendarLink(ev)} target="_blank" rel="noreferrer" className="id-gcal">+ Google Calendar</a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {idea.tasks?.length > 0 && (
                  <>
                    <div className="id-section-label" style={{ marginTop: 24 }}>Task schedule</div>
                    <div className="id-timeline">
                      {idea.tasks.map((task, i) => (
                        <div key={i} className="id-timeline-item">
                          <div className="id-timeline-dot" style={{
                            background: task.priority === 'high' ? 'rgba(255,100,100,0.15)' : `${theme.accent}20`,
                            border: `1px solid ${task.priority === 'high' ? 'rgba(255,100,100,0.3)' : theme.accent + '44'}`,
                            color: task.priority === 'high' ? '#fca5a5' : theme.accent,
                          }}>{i + 1}</div>
                          <div className="id-timeline-body">
                            <div className="id-timeline-title">{task.title}</div>
                            <div className="id-timeline-meta">{task.est_minutes} min · {task.priority} priority</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <a href={`http://localhost:8000/api/ideas/${idea.id}/export.ics`} className="id-ics-link">
                  ⬇ Download .ics — Apple Calendar, Outlook, any app
                </a>
              </div>
            )}

            {/* VISUALS */}
            {tab === 'visuals' && (
              <div>
                <h2 className="id-section-title">Visual inspiration</h2>
                <p className="id-section-sub">Mood, colour palette, and reference points for your idea.</p>

                <div className="id-section-label">Type theme</div>
                <div className="id-palette-row">
                  {theme.palette.map((color, i) => (
                    <div key={i} className="id-swatch-wrap">
                      <div className="id-swatch" style={{ background: color }} />
                      <div className="id-swatch-hex">{color}</div>
                    </div>
                  ))}
                </div>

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
                        <div className="id-section-label">AI colour palette</div>
                        <div className="id-palette-row">
                          {visuals.palette.map((color, i) => (
                            <div key={i} className="id-swatch-wrap">
                              <div className="id-swatch" style={{ background: color }} />
                              <div className="id-swatch-hex">{color}</div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {visuals.search_terms?.length > 0 && (
                      <>
                        <div className="id-section-label" style={{ marginTop: 24 }}>Visual references</div>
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
                          Opens Pinterest for each term
                        </p>
                      </>
                    )}
                  </>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  )
}