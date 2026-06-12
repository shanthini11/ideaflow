import { useState, useEffect } from 'react'
import { getIdeas, deleteIdea } from '../services/api'
import IdeaDetail from './IdeaDetail'

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .lib-root {
    min-height: 100vh;
    font-family: 'DM Sans', sans-serif;
    background: #0d0d0f;
    color: #f0ede8;
    position: relative;
  }

  .lib-gradient {
    position: fixed; inset: 0; z-index: 0;
    background:
      radial-gradient(ellipse 70% 50% at 10% 0%, rgba(100,160,255,0.12) 0%, transparent 60%),
      radial-gradient(ellipse 50% 40% at 90% 80%, rgba(200,122,255,0.1) 0%, transparent 55%),
      #0d0d0f;
    pointer-events: none;
  }

  .lib-noise {
    position: fixed; inset: 0; z-index: 1; opacity: 0.035;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
    pointer-events: none;
  }

  .lib-content { position: relative; z-index: 2; }

  .lib-nav {
    display: flex; align-items: center; justify-content: space-between;
    padding: 1.5rem 2.5rem;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    backdrop-filter: blur(20px);
    position: sticky; top: 0; z-index: 10;
    background: rgba(13,13,15,0.6);
  }

  .lib-logo {
    font-family: 'Playfair Display', serif;
    font-size: 1.4rem; font-style: italic; letter-spacing: -0.5px;
    background: linear-gradient(135deg, #f0ede8, #c8a882);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  }

  .lib-nav-btn {
    font-family: 'DM Sans', sans-serif;
    font-size: 13px; font-weight: 400;
    color: rgba(240,237,232,0.5);
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
    padding: 7px 18px; border-radius: 100px;
    cursor: pointer; transition: all 0.2s; letter-spacing: 0.2px;
  }
  .lib-nav-btn:hover { color: #f0ede8; background: rgba(255,255,255,0.09); }

  .lib-header { padding: 3rem 2.5rem 2rem; max-width: 680px; margin: 0 auto; }

  .lib-title {
    font-family: 'Playfair Display', serif;
    font-size: 2.5rem; font-weight: 400; letter-spacing: -0.5px;
    margin-bottom: 6px;
  }

  .lib-subtitle { font-size: 14px; color: rgba(240,237,232,0.35); font-weight: 300; }

  .lib-filters {
    display: flex; gap: 8px; flex-wrap: wrap;
    padding: 0 2.5rem 2rem; max-width: 680px; margin: 0 auto;
  }

  .lib-filter-btn {
    font-family: 'DM Sans', sans-serif;
    padding: 6px 16px; border-radius: 100px; font-size: 12px; font-weight: 500;
    cursor: pointer; border: 1px solid; transition: all 0.2s; letter-spacing: 0.3px;
    text-transform: capitalize;
  }
  .lib-filter-btn.active {
    background: rgba(200,122,255,0.15); color: #d4a0ff;
    border-color: rgba(200,122,255,0.3);
  }
  .lib-filter-btn.inactive {
    background: transparent; color: rgba(240,237,232,0.35);
    border-color: rgba(255,255,255,0.08);
  }
  .lib-filter-btn.inactive:hover { color: rgba(240,237,232,0.7); border-color: rgba(255,255,255,0.2); }

  .lib-list { max-width: 680px; margin: 0 auto; padding: 0 2.5rem 4rem; display: flex; flex-direction: column; gap: 10px; }

  .lib-empty { text-align: center; padding: 4rem 2rem; color: rgba(240,237,232,0.25); }
  .lib-empty p { font-size: 14px; margin-bottom: 12px; font-weight: 300; }
  .lib-empty-btn { font-size: 13px; color: #d4a0ff; background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; }

  .lib-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px; overflow: hidden;
    transition: border-color 0.2s;
  }
  .lib-card:hover { border-color: rgba(255,255,255,0.15); }

  .lib-card-header {
    padding: 1.25rem 1.5rem;
    cursor: pointer;
    display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  }

  .lib-card-left { flex: 1; }

  .lib-card-meta { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }

  .lib-type-pill {
    font-size: 10px; font-weight: 500; letter-spacing: 1px; text-transform: uppercase;
    padding: 3px 10px; border-radius: 100px;
    background: rgba(200,122,255,0.12); color: #c87aff;
    border: 1px solid rgba(200,122,255,0.15);
  }

  .lib-date { font-size: 11px; color: rgba(240,237,232,0.25); font-weight: 300; }

  .lib-memo-badge {
    font-size: 10px; padding: 3px 8px; border-radius: 100px; font-weight: 500;
    background: rgba(134,239,172,0.1); color: #86efac;
    border: 1px solid rgba(134,239,172,0.15);
  }

  .lib-card-summary { font-size: 13px; color: rgba(240,237,232,0.55); line-height: 1.55; font-weight: 300; }

  .lib-card-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; margin-top: 2px; }

  .lib-delete-btn {
    background: none; border: none; cursor: pointer;
    font-size: 14px; color: rgba(240,237,232,0.2);
    padding: 4px 6px; border-radius: 6px;
    transition: color 0.2s, background 0.2s;
    line-height: 1; font-family: 'DM Sans', sans-serif;
  }
  .lib-delete-btn:hover { color: #fca5a5; background: rgba(220,38,38,0.1); }

  .lib-card-arrow { color: rgba(240,237,232,0.2); font-size: 16px; transition: color 0.2s; }
  .lib-card-header:hover .lib-card-arrow { color: rgba(240,237,232,0.5); }

  .lib-confirm-overlay {
    position: fixed; inset: 0; z-index: 100;
    background: rgba(0,0,0,0.6); backdrop-filter: blur(8px);
    display: flex; align-items: center; justify-content: center;
    padding: 1rem;
  }

  .lib-confirm-box {
    background: #1a1a1f;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 16px; padding: 1.75rem;
    max-width: 340px; width: 100%;
    box-shadow: 0 40px 80px rgba(0,0,0,0.5);
  }

  .lib-confirm-title {
    font-family: 'Playfair Display', serif;
    font-size: 1.2rem; font-weight: 400;
    margin-bottom: 8px; color: #f0ede8;
  }

  .lib-confirm-text {
    font-size: 13px; color: rgba(240,237,232,0.45);
    line-height: 1.6; font-weight: 300; margin-bottom: 1.5rem;
  }

  .lib-confirm-btns { display: flex; gap: 8px; }

  .lib-confirm-delete {
    flex: 1; padding: 10px;
    background: rgba(220,38,38,0.15); color: #fca5a5;
    border: 1px solid rgba(220,38,38,0.25);
    border-radius: 10px; font-size: 13px; font-weight: 500;
    cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s;
  }
  .lib-confirm-delete:hover { background: rgba(220,38,38,0.25); }

  .lib-confirm-cancel {
    flex: 1; padding: 10px;
    background: rgba(255,255,255,0.05); color: rgba(240,237,232,0.5);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px; font-size: 13px;
    cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s;
  }
  .lib-confirm-cancel:hover { color: #f0ede8; background: rgba(255,255,255,0.08); }
`

export default function Library() {
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [confirmId, setConfirmId] = useState(null)
  const [selectedIdea, setSelectedIdea] = useState(null)

  useEffect(() => {
    getIdeas()
      .then(res => setIdeas(res.data))
      .catch(() => setIdeas([]))
      .finally(() => setLoading(false))
  }, [])

  const handleDeleteClick = (e, ideaId) => {
    e.stopPropagation()
    setConfirmId(ideaId)
  }

  const handleDeleteConfirm = async () => {
    try {
      await deleteIdea(confirmId)
      setIdeas(prev => prev.filter(i => i.id !== confirmId))
    } catch (err) {
      alert('Failed to delete. Try again.')
    } finally {
      setConfirmId(null)
    }
  }

  const types = ['all', ...new Set(ideas.map(i => i.idea_type))]
  const filtered = filter === 'all' ? ideas : ideas.filter(i => i.idea_type === filter)

  if (selectedIdea) {
    return <IdeaDetail ideaId={selectedIdea} onBack={() => setSelectedIdea(null)} />
  }

  return (
    <>
      <style>{styles}</style>
      <div className="lib-root">
        <div className="lib-gradient" />
        <div className="lib-noise" />
        <div className="lib-content">

          <nav className="lib-nav">
            <span className="lib-logo">ideaflow</span>
            <button className="lib-nav-btn" onClick={() => window.navigateTo('/')}>
              + New idea
            </button>
          </nav>

          <div className="lib-header">
            <h1 className="lib-title">My ideas</h1>
            <p className="lib-subtitle">
              {ideas.length} idea{ideas.length !== 1 ? 's' : ''} captured
            </p>
          </div>

          <div className="lib-filters">
            {types.map(t => (
              <button key={t} onClick={() => setFilter(t)}
                className={`lib-filter-btn ${filter === t ? 'active' : 'inactive'}`}>
                {t}
              </button>
            ))}
          </div>

          <div className="lib-list">
            {loading && (
              <p style={{ textAlign: 'center', color: 'rgba(240,237,232,0.25)', fontSize: 14, fontWeight: 300 }}>
                Loading...
              </p>
            )}

            {!loading && filtered.length === 0 && (
              <div className="lib-empty">
                <p>No ideas captured yet.</p>
                <button className="lib-empty-btn" onClick={() => window.navigateTo('/')}>
                  Record your first idea →
                </button>
              </div>
            )}

            {filtered.map(idea => {
              const score = Math.round((idea.viability_score || 0) * 100)
              const scoreColor = score > 70 ? '#86efac' : score > 40 ? '#fcd34d' : '#fca5a5'

              return (
                <div key={idea.id} className="lib-card">
                  <div className="lib-card-header"
                    onClick={() => setSelectedIdea(idea.id)}>
                    <div className="lib-card-left">
                      <div className="lib-card-meta">
                        <span className="lib-type-pill">{idea.idea_type}</span>
                        <span className="lib-date">
                          {new Date(idea.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        {idea.memo_count > 1 && (
                          <span className="lib-memo-badge">{idea.memo_count} memos</span>
                        )}
                        <span style={{ fontSize: 12, fontWeight: 500, color: scoreColor }}>
                          {score}%
                        </span>
                      </div>
                      <p className="lib-card-summary">
                        {idea.summary?.slice(0, 130)}{idea.summary?.length > 130 ? '...' : ''}
                      </p>
                    </div>
                    <div className="lib-card-actions">
                      <button
                        className="lib-delete-btn"
                        onClick={(e) => handleDeleteClick(e, idea.id)}
                        title="Delete idea">
                        ✕
                      </button>
                      <span className="lib-card-arrow">→</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {confirmId && (
          <div className="lib-confirm-overlay" onClick={() => setConfirmId(null)}>
            <div className="lib-confirm-box" onClick={e => e.stopPropagation()}>
              <h3 className="lib-confirm-title">Delete this idea?</h3>
              <p className="lib-confirm-text">
                This will permanently remove the idea and all its memos. This cannot be undone.
              </p>
              <div className="lib-confirm-btns">
                <button className="lib-confirm-cancel" onClick={() => setConfirmId(null)}>
                  Cancel
                </button>
                <button className="lib-confirm-delete" onClick={handleDeleteConfirm}>
                  Yes, delete
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  )
}