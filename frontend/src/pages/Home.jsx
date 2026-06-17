import { useState } from 'react'
import Recorder from '../components/Recorder'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8000/api' })

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Abril+Fatface&family=DM+Sans:wght@300;400;500&display=swap');

  .if-root { min-height: 100vh; font-family: 'DM Sans', sans-serif; background: var(--bg); color: var(--text); position: relative; overflow-x: hidden; transition: background 0.3s, color 0.3s; }

  .if-gradient-dark { position: fixed; inset: 0; z-index: 0; background: radial-gradient(ellipse 80% 60% at 20% -10%, rgba(255,160,100,0.15) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 10%, rgba(160,100,255,0.12) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 50% 100%, rgba(100,160,255,0.08) 0%, transparent 60%); pointer-events: none; }

  .if-gradient-light { position: fixed; inset: 0; z-index: 0; background: radial-gradient(ellipse 80% 60% at 20% -10%, rgba(255,160,100,0.08) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 10%, rgba(160,100,255,0.06) 0%, transparent 55%); pointer-events: none; }

  .if-noise { position: fixed; inset: 0; z-index: 1; opacity: 0.03; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E"); pointer-events: none; }

  .if-content { position: relative; z-index: 2; }

  .if-nav { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 2.5rem; border-bottom: 1px solid var(--border); backdrop-filter: blur(20px); position: sticky; top: 0; z-index: 10; background: var(--nav-bg); }

  .if-logo { font-family: 'Abril Fatface', serif; font-size: 1.5rem; letter-spacing: -0.5px; background: linear-gradient(135deg, #ffb07a, #c87aff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

  .if-nav-right { display: flex; align-items: center; gap: 10px; }

  .if-theme-btn { width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--border2); background: var(--bg2); color: var(--text2); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 16px; transition: all 0.2s; }
  .if-theme-btn:hover { background: var(--bg3); color: var(--text); }

  .if-nav-btn { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 400; color: var(--text2); background: var(--bg2); border: 1px solid var(--border); padding: 7px 18px; border-radius: 100px; cursor: pointer; transition: all 0.2s; }
  .if-nav-btn:hover { color: var(--text); background: var(--bg3); }

  .if-hero { text-align: center; padding: 5rem 4rem 3rem; }
  .if-eyebrow { display: inline-block; font-size: 11px; font-weight: 500; letter-spacing: 2.5px; text-transform: uppercase; color: var(--accent); margin-bottom: 1.5rem; }

  .if-headline { font-family: 'Playfair Display', serif; font-size: clamp(2.8rem, 6vw, 4.5rem); font-weight: 400; line-height: 1.1; letter-spacing: -1px; margin-bottom: 1rem; color: var(--text); }
  .if-headline em { font-style: italic; background: linear-gradient(135deg, #ffb07a, #c87aff, #7ab4ff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }

  .if-subline { font-size: 15px; font-weight: 300; color: var(--text2); letter-spacing: 0.3px; }

  .if-recorder-wrap { max-width: 600px; margin: 2.5rem auto 0; padding: 0 2rem; }
  .if-glass { background: var(--bg2); border: 1px solid var(--border); border-radius: 24px; padding: 2.5rem 2rem; backdrop-filter: blur(30px); box-shadow: 0 40px 80px rgba(0,0,0,0.15); }

  .if-loading { text-align: center; padding: 2rem; color: var(--text3); font-size: 14px; font-weight: 300; }
  .if-spinner { width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid var(--border2); border-top-color: #c87aff; animation: spin 0.8s linear infinite; margin: 10px auto 0; }

  .if-error { max-width: 520px; margin: 1rem auto; padding: 12px 18px; background: rgba(220,38,38,0.08); border: 1px solid rgba(220,38,38,0.2); border-radius: 12px; color: #fca5a5; font-size: 13px; text-align: center; }
  .if-saved { text-align: center; font-size: 12px; color: #86efac; margin-top: 0.75rem; letter-spacing: 0.5px; opacity: 0.7; }

  .if-cluster { max-width: 520px; margin: 1.5rem auto; padding: 1.5rem; background: var(--bg2); border: 1px solid rgba(200,122,255,0.2); border-radius: 16px; }
  .if-cluster h4 { font-size: 14px; font-weight: 500; color: var(--text); margin-bottom: 6px; font-family: 'Playfair Display', serif; }
  .if-cluster p { font-size: 13px; color: var(--text2); line-height: 1.5; margin-bottom: 1rem; font-style: italic; }
  .if-cluster-q { font-size: 13px; color: var(--text); margin-bottom: 0.75rem; font-style: normal !important; }
  .if-cluster-btns { display: flex; gap: 8px; }
  .if-btn-primary { flex: 1; padding: 10px; background: linear-gradient(135deg, #c87aff, #7ab4ff); color: #fff; border: none; border-radius: 10px; font-size: 13px; font-weight: 500; cursor: pointer; font-family: 'DM Sans', sans-serif; }
  .if-btn-ghost { flex: 1; padding: 10px; background: var(--bg2); color: var(--text2); border: 1px solid var(--border); border-radius: 10px; font-size: 13px; cursor: pointer; font-family: 'DM Sans', sans-serif; }

  .if-output { max-width: 680px; margin: 2.5rem auto 4rem; padding: 0 2rem; }
  .if-card { background: var(--bg2); border: 1px solid var(--border); border-radius: 20px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.1); }
  .if-card-header { padding: 1.5rem 1.75rem; border-bottom: 1px solid var(--border); }
  .if-card-meta { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }

  /* new editorial pill style */
  .if-type-pill { font-family: 'DM Sans', sans-serif; font-size: 10px; font-weight: 500; letter-spacing: 2px; text-transform: uppercase; padding: 4px 12px; border-radius: 100px; background: transparent; border: 1px solid var(--accent); color: var(--accent); }

  .if-score { font-family: 'Playfair Display', serif; font-size: 15px; font-style: italic; }
  .if-summary { font-size: 14px; color: var(--text2); line-height: 1.7; font-weight: 300; }

  .if-tabs { display: flex; border-bottom: 1px solid var(--border); overflow-x: auto; scrollbar-width: none; }
  .if-tabs::-webkit-scrollbar { display: none; }
  .if-tab { flex: 1; padding: 14px 8px; font-size: 11px; font-weight: 500; letter-spacing: 0.8px; text-transform: uppercase; border: none; cursor: pointer; white-space: nowrap; font-family: 'DM Sans', sans-serif; transition: all 0.2s; background: transparent; color: var(--text3); border-bottom: 2px solid transparent; position: relative; top: 1px; }
  .if-tab.active { color: var(--text); border-bottom-color: #c87aff; }

  .if-tab-content { padding: 1.5rem 1.75rem; }

  .if-plan-item { display: flex; gap: 14px; align-items: flex-start; padding: 10px 0; border-bottom: 1px solid var(--border); }
  .if-plan-item:last-child { border-bottom: none; }
  .if-plan-num { width: 22px; height: 22px; border-radius: 50%; background: transparent; border: 1px solid var(--accent); color: var(--accent); font-size: 11px; font-weight: 600; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .if-plan-text { font-size: 14px; color: var(--text2); line-height: 1.55; font-weight: 300; padding-top: 1px; }

  .if-task-item { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: var(--bg2); border: 1px solid var(--border); border-radius: 8px; margin-bottom: 8px; }
  .if-task-title { font-size: 13px; color: var(--text); font-weight: 300; }
  .if-task-meta { display: flex; gap: 8px; align-items: center; flex-shrink: 0; }
  .if-task-time { font-size: 11px; color: var(--text3); }

  /* editorial priority — no background, just border */
  .if-priority { font-size: 10px; padding: 2px 8px; border-radius: 100px; font-weight: 500; background: transparent; letter-spacing: 0.5px; }
  .if-priority.high { color: #fca5a5; border: 1px solid rgba(255,100,100,0.4); }
  .if-priority.medium { color: #86efac; border: 1px solid rgba(100,255,180,0.3); }
  .if-priority.low { color: var(--text3); border: 1px solid var(--border2); }

  .if-cal-item { padding: 12px 14px; background: var(--bg2); border: 1px solid var(--border); border-radius: 10px; margin-bottom: 8px; }
  .if-cal-title { font-size: 13px; font-weight: 500; color: var(--text); margin-bottom: 4px; font-family: 'Playfair Display', serif; font-style: italic; }
  .if-cal-meta { font-size: 12px; color: var(--text3); margin-bottom: 10px; font-weight: 300; }
  .if-gcal { font-size: 11px; padding: 5px 12px; background: transparent; color: #7ab4ff; border: 1px solid rgba(122,180,255,0.3); border-radius: 100px; text-decoration: none; font-weight: 500; letter-spacing: 0.3px; }
  .if-ics { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px; background: var(--bg2); border: 1px dashed var(--border2); border-radius: 10px; font-size: 12px; color: var(--text3); text-decoration: none; margin-top: 12px; font-weight: 300; }

  .if-var-item { padding: 14px; background: var(--bg2); border: 1px solid var(--border); border-radius: 10px; margin-bottom: 8px; }
  .if-var-title { font-size: 13px; font-weight: 500; color: var(--text); margin-bottom: 4px; font-family: 'Playfair Display', serif; }
  .if-var-desc { font-size: 13px; color: var(--text2); line-height: 1.5; font-weight: 300; }

  .if-detail-section { margin-bottom: 18px; }
  .if-detail-label { font-size: 10px; font-weight: 500; letter-spacing: 1.5px; text-transform: uppercase; color: var(--accent); margin-bottom: 8px; }
  .if-detail-text { font-size: 13px; color: var(--text2); line-height: 1.65; font-weight: 300; }
  .if-detail-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .if-detail-list li { font-size: 13px; color: var(--text2); display: flex; gap: 8px; font-weight: 300; }
  .if-detail-list li::before { content: '—'; color: var(--accent); flex-shrink: 0; }
  .if-detail-obj-item { padding: 10px 12px; background: var(--bg2); border: 1px solid var(--border); border-radius: 8px; margin-bottom: 6px; }
  .if-detail-obj-key { font-size: 10px; color: var(--text3); text-transform: capitalize; margin-bottom: 2px; }
  .if-detail-obj-val { font-size: 13px; color: var(--text2); line-height: 1.5; font-weight: 300; }
`

export default function Home({ theme }) {
  const [output, setOutput] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState('')
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(false)
  const [relatedIdea, setRelatedIdea] = useState(null)
  const [pendingData, setPendingData] = useState(null)
  const [pendingTranscript, setPendingTranscript] = useState(null)
  const [audioUrl, setAudioUrl] = useState(null)

  const handleTranscript = async (text, capturedAudioUrl) => {
    setLoading(true)
    setError(null)
    setSaved(false)
    setRelatedIdea(null)
    setOutput(null)
    setAudioUrl(capturedAudioUrl || null)

    try {
      setLoadingMsg('Detecting idea type...')
      const existingRes = await api.get('/ideas')
      const existing = existingRes.data.map(i => ({ id: i.id, summary: i.summary }))

      setLoadingMsg('Structuring your idea...')
      const res = await api.post('/structure', { transcript: text, existing_ideas: existing })
      const data = res.data

      setPendingTranscript(text)
      setPendingData(data)

      if (data.related_idea) {
        setRelatedIdea(data.related_idea)
        setOutput(data)
      } else {
        await saveIdea(text, data, null, capturedAudioUrl)
        setOutput(data)
      }
    } catch (e) {
      console.error(e)
      setError('Failed to structure idea. Try again.')
    } finally {
      setLoading(false)
      setLoadingMsg('')
    }
  }

  const saveIdea = async (text, data, parentId, directAudioUrl) => {
    const finalAudioUrl = directAudioUrl || audioUrl || null
    console.log('Saving with audio_url:', finalAudioUrl)

    const res = await api.post('/ideas', {
      transcript: text,
      idea_type: data.idea_type,
      viability_score: data.viability_score,
      detailed_output: data,
      structured_output: data,
      plan: data.plan,
      research_angles: data.research_angles,
      resources: data.resources,
      variations: data.variations,
      tasks: data.tasks,
      calendar_events: data.calendar_events,
      summary: data.summary,
      parent_idea_id: parentId || null,
      audio_url: finalAudioUrl,
    })

    setOutput(prev => ({ ...prev, id: res.data.id }))

    if (parentId) {
      try {
        const threadRes = await api.post('/thread-summary', { ideas: [{ transcript: text }] })
        await api.patch(`/ideas/${parentId}/thread-summary`, { thread_summary: threadRes.data.thread_summary })
      } catch (e) { console.error('Thread summary failed', e) }
    }

    setSaved(true)
    setRelatedIdea(null)
  }

  const handleMerge = async () => { await saveIdea(pendingTranscript, pendingData, relatedIdea.id, audioUrl) }
  const handleKeepSeparate = async () => { await saveIdea(pendingTranscript, pendingData, null, audioUrl) }

  const isDark = theme === 'dark'

  return (
    <>
      <style>{styles}</style>
      <div className="if-root">
        <div className={isDark ? 'if-gradient-dark' : 'if-gradient-light'} />
        <div className="if-noise" />
        <div className="if-content">

          <nav className="if-nav">
  <span className="if-logo">ideaflow</span>
  <div className="if-nav-right">
    <button className="if-theme-btn" onClick={() => window.toggleTheme()}>
      {isDark ? '☀️' : '🌙'}
    </button>
    <button className="if-nav-btn" onClick={() => window.navigateTo('/library')}>
      My ideas →
    </button>
    {user && (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {user.user_metadata?.avatar_url && (
          <img src={user.user_metadata.avatar_url} alt="avatar"
            style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.15)' }} />
        )}
        <button onClick={() => window.signOut()}
          style={{ fontSize: 12, color: 'rgba(240,237,232,0.35)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
          Sign out
        </button>
      </div>
    )}
  </div>
</nav>

          <div className="if-hero">
            <span className="if-eyebrow">Voice · Structure · Action</span>
            <h1 className="if-headline">
              Your ideas,<br /><em>finally realized.</em>
            </h1>
            <p className="if-subline">Speak freely. Get a structured plan instantly.</p>
          </div>

          <div className="if-recorder-wrap">
            <div className="if-glass">
              <Recorder onTranscript={handleTranscript} dark={isDark} />
            </div>
          </div>

          {loading && (
            <div className="if-loading">
              {loadingMsg}
              <div className="if-spinner" />
            </div>
          )}

          {error && <div className="if-error">{error}</div>}

          {relatedIdea && !saved && (
            <div className="if-cluster">
              <h4>This sounds related to an existing idea</h4>
              <p>"{relatedIdea.summary?.slice(0, 120)}..."</p>
              <p className="if-cluster-q">Add this memo to that idea's thread?</p>
              <div className="if-cluster-btns">
                <button className="if-btn-primary" onClick={handleMerge}>Yes, add to thread</button>
                <button className="if-btn-ghost" onClick={handleKeepSeparate}>No, keep separate</button>
              </div>
            </div>
          )}

          {saved && <p className="if-saved">✦ saved to your library</p>}
          {output && !loading && <IdeaOutput data={output} />}

        </div>
      </div>
    </>
  )
}

function IdeaOutput({ data }) {
  const [tab, setTab] = useState('plan')
  const tabs = ['plan', 'details', 'tasks', 'calendar', 'variations']
  const score = Math.round((data.viability_score || 0) * 100)
  const scoreColor = score > 70 ? '#86efac' : score > 40 ? '#fcd34d' : '#fca5a5'

  return (
    <div className="if-output">
      <div className="if-card">
        <div className="if-card-header">
          <div className="if-card-meta">
            <span className="if-type-pill">{data.idea_type}</span>
            <span className="if-score" style={{ color: scoreColor }}>{score}% viable</span>
          </div>
          <p className="if-summary">{data.summary}</p>
        </div>

        <div className="if-tabs">
          {tabs.map(t => (
            <button key={t} className={`if-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        <div className="if-tab-content">
          {tab === 'plan' && (
            <div>
              {data.plan?.map((step, i) => (
                <div key={i} className="if-plan-item">
                  <span className="if-plan-num">{i + 1}</span>
                  <span className="if-plan-text">{step}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'details' && <DetailsTab data={data} />}

          {tab === 'tasks' && (
            <div>
              {data.tasks?.map((task, i) => (
                <div key={i} className="if-task-item">
                  <span className="if-task-title">{task.title}</span>
                  <div className="if-task-meta">
                    <span className="if-task-time">{task.est_minutes}m</span>
                    <span className={`if-priority ${task.priority}`}>{task.priority}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'calendar' && (
            <div>
              {data.calendar_events?.map((ev, i) => (
                <div key={i} className="if-cal-item">
                  <div className="if-cal-title">{ev.title}</div>
                  <div className="if-cal-meta">{ev.duration_min} min · best in the {ev.ideal_time}</div>
                  <a href={calendarLink(ev)} target="_blank" rel="noreferrer" className="if-gcal">+ Google Calendar</a>
                </div>
              ))}
              {data.id && (
                <a href={`http://localhost:8000/api/ideas/${data.id}/export.ics`} className="if-ics">
                  ⬇ Download .ics — Apple Calendar, Outlook, any app
                </a>
              )}
            </div>
          )}

          {tab === 'variations' && (
            <div>
              {data.variations?.map((v, i) => (
                <div key={i} className="if-var-item">
                  <div className="if-var-title">{v.title}</div>
                  <div className="if-var-desc">{v.description}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function DetailsTab({ data }) {
  const sections = {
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

  const fields = sections[data.idea_type] || sections.general

  return (
    <div>
      {fields.map(({ key, label, isList, isObj }) => {
        const val = data[key]
        if (!val) return null
        return (
          <div key={key} className="if-detail-section">
            <div className="if-detail-label">{label}</div>
            {isList && Array.isArray(val) ? (
              <ul className="if-detail-list">{val.map((item, i) => <li key={i}>{item}</li>)}</ul>
            ) : isObj && typeof val === 'object' ? (
              <div>
                {Object.entries(val).map(([k, v]) => (
                  <div key={k} className="if-detail-obj-item">
                    <div className="if-detail-obj-key">{k.replace(/_/g, ' ')}</div>
                    <div className="if-detail-obj-val">{typeof v === 'string' ? v : JSON.stringify(v)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="if-detail-text">{val}</p>
            )}
          </div>
        )
      })}
      {data.resources && (
        <div className="if-detail-section">
          <div className="if-detail-label">Resources</div>
          <ul className="if-detail-list">{data.resources.map((r, i) => <li key={i}>{r}</li>)}</ul>
        </div>
      )}
    </div>
  )
}

function calendarLink(ev) {
  const title = encodeURIComponent(ev.title)
  const now = new Date()
  const start = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const end = new Date(now.getTime() + (ev.duration_min || 60) * 60000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}`
}