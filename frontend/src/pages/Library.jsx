import { useState, useEffect } from 'react'
import { getIdeas, deleteIdea } from '../services/api'
import IdeaDetail from './IdeaDetail'

const getStyles = (theme) => `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Abril+Fatface&family=DM+Sans:wght@300;400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .lib-root {
    min-height: 100vh;
    font-family: 'DM Sans', sans-serif;
    background: ${theme === 'dark' ? '#0d0d0f' : '#f5f2ee'};
    color: ${theme === 'dark' ? '#f0ede8' : '#1a1714'};
    position: relative;
  }

  .lib-gradient {
    position: fixed; inset: 0; z-index: 0; pointer-events: none;
    background: ${theme === 'dark'
      ? 'radial-gradient(ellipse 70% 50% at 10% 0%, rgba(100,160,255,0.1) 0%, transparent 60%), radial-gradient(ellipse 50% 40% at 90% 80%, rgba(200,122,255,0.08) 0%, transparent 55%)'
      : 'radial-gradient(ellipse 70% 50% at 10% 0%, rgba(100,160,255,0.05) 0%, transparent 60%)'};
  }

  .lib-content { position: relative; z-index: 2; }

  .lib-nav {
    display: flex; align-items: center; justify-content: space-between;
    padding: 1.25rem 3rem;
    border-bottom: 1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)'};
    backdrop-filter: blur(20px);
    position: sticky; top: 0; z-index: 10;
    background: ${theme === 'dark' ? 'rgba(13,13,15,0.85)' : 'rgba(245,242,238,0.9)'};
  }

  .lib-logo {
    font-family: 'Abril Fatface', serif;
    font-size: 1.5rem; letter-spacing: -0.5px;
    background: linear-gradient(135deg, #ffb07a, #c87aff);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  }

  .lib-nav-right { display: flex; align-items: center; gap: 10px; }

  .lib-theme-btn {
    width: 36px; height: 36px; border-radius: 50%;
    border: 1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'};
    background: ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'};
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    font-size: 16px; transition: all 0.2s;
  }

  .lib-nav-btn {
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 400;
    color: ${theme === 'dark' ? 'rgba(240,237,232,0.5)' : 'rgba(26,23,20,0.5)'};
    background: ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'};
    border: 1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'};
    padding: 7px 18px; border-radius: 100px; cursor: pointer; transition: all 0.2s;
  }

  .lib-header { padding: 3rem 4rem 1.5rem; }
  .lib-header-top { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 6px; }

  .lib-title {
    font-family: 'Playfair Display', serif;
    font-size: 3rem; font-weight: 400; letter-spacing: -1px;
    color: ${theme === 'dark' ? '#f0ede8' : '#1a1714'};
  }

  .lib-subtitle {
    font-size: 14px;
    color: ${theme === 'dark' ? 'rgba(240,237,232,0.35)' : 'rgba(26,23,20,0.4)'};
    font-weight: 300;
  }

  .lib-search-row {
    padding: 0 4rem 1.5rem;
    display: flex; gap: 12px; align-items: center;
  }

  .lib-search-wrap { position: relative; flex: 1; max-width: 480px; }
  .lib-search-icon {
    position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
    color: ${theme === 'dark' ? 'rgba(240,237,232,0.25)' : 'rgba(26,23,20,0.3)'};
    font-size: 16px; pointer-events: none;
  }
  .lib-search {
    width: 100%; padding: 10px 14px 10px 40px;
    background: ${theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'};
    border: 1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)'};
    border-radius: 12px;
    color: ${theme === 'dark' ? '#f0ede8' : '#1a1714'};
    font-size: 14px; font-family: 'DM Sans', sans-serif; outline: none; transition: border-color 0.2s;
  }
  .lib-search:focus { border-color: rgba(200,122,255,0.4); }
  .lib-search::placeholder { color: ${theme === 'dark' ? 'rgba(240,237,232,0.2)' : 'rgba(26,23,20,0.3)'}; }

  .lib-filters { display: flex; gap: 8px; flex-wrap: wrap; }

  .lib-filter-btn {
    font-family: 'DM Sans', sans-serif;
    padding: 6px 16px; border-radius: 100px; font-size: 12px; font-weight: 500;
    cursor: pointer; border: 1px solid; transition: all 0.2s; letter-spacing: 0.3px;
    text-transform: capitalize;
  }
  .lib-filter-btn.active {
    background: transparent;
    color: #c87aff; border-color: rgba(200,122,255,0.5);
  }
  .lib-filter-btn.inactive {
    background: transparent;
    color: ${theme === 'dark' ? 'rgba(240,237,232,0.3)' : 'rgba(26,23,20,0.35)'};
    border-color: ${theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)'};
  }

  .lib-grid {
    padding: 1.5rem 4rem 4rem;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 14px;
  }

  .lib-empty { text-align: center; padding: 4rem 2rem; color: ${theme === 'dark' ? 'rgba(240,237,232,0.25)' : 'rgba(26,23,20,0.3)'}; grid-column: 1 / -1; }
  .lib-empty p { font-size: 14px; margin-bottom: 12px; font-weight: 300; }
  .lib-empty-btn { font-size: 13px; color: #c87aff; background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; }

  .lib-card {
    background: ${theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.8)'};
    border: 1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)'};
    border-radius: 16px; overflow: hidden;
    transition: all 0.2s; cursor: pointer;
    box-shadow: ${theme === 'dark' ? 'none' : '0 2px 12px rgba(0,0,0,0.06)'};
  }
  .lib-card:hover {
    border-color: ${theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)'};
    transform: translateY(-2px);
    box-shadow: ${theme === 'dark' ? '0 8px 30px rgba(0,0,0,0.3)' : '0 8px 30px rgba(0,0,0,0.1)'};
  }

  .lib-card-inner { padding: 1.25rem 1.5rem; }

  .lib-card-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; }

  .lib-card-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

  .lib-type-pill {
    font-size: 10px; font-weight: 500; letter-spacing: 1.5px; text-transform: uppercase;
    padding: 3px 10px; border-radius: 100px;
    background: transparent; color: #c87aff;
    border: 1px solid rgba(200,122,255,0.4);
  }

  .lib-date { font-size: 11px; color: ${theme === 'dark' ? 'rgba(240,237,232,0.25)' : 'rgba(26,23,20,0.3)'}; font-weight: 300; }

  .lib-memo-badge {
    font-size: 10px; padding: 2px 8px; border-radius: 100px;
    background: transparent; color: #86efac;
    border: 1px solid rgba(134,239,172,0.3);
  }

  .lib-card-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

  .lib-delete-btn {
    background: none; border: none; cursor: pointer;
    font-size: 13px; color: ${theme === 'dark' ? 'rgba(240,237,232,0.2)' : 'rgba(26,23,20,0.2)'};
    padding: 4px 6px; border-radius: 6px; transition: all 0.2s; line-height: 1;
  }
  .lib-delete-btn:hover { color: #fca5a5; background: rgba(220,38,38,0.1); }

  .lib-card-arrow {
    font-size: 14px;
    color: ${theme === 'dark' ? 'rgba(240,237,232,0.2)' : 'rgba(26,23,20,0.2)'};
  }

  .lib-card-summary {
    font-size: 13px;
    color: ${theme === 'dark' ? 'rgba(240,237,232,0.6)' : 'rgba(26,23,20,0.6)'};
    line-height: 1.6; font-weight: 300;
    margin-bottom: 12px;
  }

  .lib-card-footer {
    display: flex; align-items: center; justify-content: space-between;
    padding-top: 10px;
    border-top: 1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'};
  }

  .lib-viability { font-size: 12px; font-weight: 500; font-family: 'Playfair Display', serif; font-style: italic; }
  .lib-open-hint { font-size: 11px; color: ${theme === 'dark' ? 'rgba(240,237,232,0.2)' : 'rgba(26,23,20,0.25)'}; }

  .lib-confirm-overlay {
    position: fixed; inset: 0; z-index: 100;
    background: rgba(0,0,0,0.6); backdrop-filter: blur(8px);
    display: flex; align-items: center; justify-content: center; padding: 1rem;
  }
  .lib-confirm-box {
    background: ${theme === 'dark' ? '#1a1a1f' : '#fff'};
    border: 1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'};
    border-radius: 16px; padding: 1.75rem; max-width: 340px; width: 100%;
  }
  .lib-confirm-title {
    font-family: 'Playfair Display', serif; font-size: 1.2rem; font-weight: 400;
    margin-bottom: 8px; color: ${theme === 'dark' ? '#f0ede8' : '#1a1714'};
  }
  .lib-confirm-text {
    font-size: 13px; color: ${theme === 'dark' ? 'rgba(240,237,232,0.45)' : 'rgba(26,23,20,0.5)'};
    line-height: 1.6; font-weight: 300; margin-bottom: 1.5rem;
  }
  .lib-confirm-btns { display: flex; gap: 8px; }
  .lib-confirm-delete {
    flex: 1; padding: 10px; background: rgba(220,38,38,0.12); color: #fca5a5;
    border: 1px solid rgba(220,38,38,0.25); border-radius: 10px; font-size: 13px;
    font-weight: 500; cursor: pointer; font-family: 'DM Sans', sans-serif;
  }
  .lib-confirm-cancel {
    flex: 1; padding: 10px;
    background: ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'};
    color: ${theme === 'dark' ? 'rgba(240,237,232,0.5)' : 'rgba(26,23,20,0.5)'};
    border: 1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)'};
    border-radius: 10px; font-size: 13px; cursor: pointer; font-family: 'DM Sans', sans-serif;
  }
`

export default function Library({ theme = 'dark' }) {
  const [ideas, setIdeas] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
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
    } catch {
      alert('Failed to delete. Try again.')
    } finally {
      setConfirmId(null)
    }
  }

  const types = ['all', ...new Set(ideas.map(i => i.idea_type))]

  const filtered = ideas
    .filter(i => filter === 'all' || i.idea_type === filter)
    .filter(i => !search ||
      i.summary?.toLowerCase().includes(search.toLowerCase()) ||
      i.transcript?.toLowerCase().includes(search.toLowerCase())
    )

  if (selectedIdea) {
    return <IdeaDetail ideaId={selectedIdea} onBack={() => setSelectedIdea(null)} theme={theme} />
  }

  const styles = getStyles(theme)

  return (
    <>
      <style>{styles}</style>
      <div className="lib-root">
        <div className="lib-gradient" />
        <div className="lib-content">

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
          <div className="lib-header">
            <div className="lib-header-top">
              <h1 className="lib-title">My ideas</h1>
            </div>
            <p className="lib-subtitle">{ideas.length} idea{ideas.length !== 1 ? 's' : ''} captured</p>
          </div>

          <div className="lib-search-row">
            <div className="lib-search-wrap">
              <span className="lib-search-icon">⌕</span>
              <input
                className="lib-search"
                placeholder="Search your ideas..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="lib-filters">
              {types.map(t => (
                <button key={t} onClick={() => setFilter(t)}
                  className={`lib-filter-btn ${filter === t ? 'active' : 'inactive'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="lib-grid">
            {loading && (
              <p style={{ textAlign: 'center', color: theme === 'dark' ? 'rgba(240,237,232,0.25)' : 'rgba(26,23,20,0.3)', fontSize: 14, fontWeight: 300, gridColumn: '1 / -1' }}>
                Loading...
              </p>
            )}

            {!loading && filtered.length === 0 && (
              <div className="lib-empty">
                <p>No ideas found.</p>
                <button className="lib-empty-btn" onClick={() => window.navigateTo('/')}>
                  Record your first idea →
                </button>
              </div>
            )}

            {filtered.map(idea => {
              const score = Math.round((idea.viability_score || 0) * 100)
              const scoreColor = score > 70 ? '#86efac' : score > 40 ? '#fcd34d' : '#fca5a5'

              return (
                <div key={idea.id} className="lib-card" onClick={() => setSelectedIdea(idea.id)}>
                  <div className="lib-card-inner">
                    <div className="lib-card-top">
                      <div className="lib-card-meta">
                        <span className="lib-type-pill">{idea.idea_type}</span>
                        <span className="lib-date">
                          {new Date(idea.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        {idea.memo_count > 1 && (
                          <span className="lib-memo-badge">{idea.memo_count} memos</span>
                        )}
                      </div>
                      <div className="lib-card-actions">
                        <button className="lib-delete-btn" onClick={(e) => handleDeleteClick(e, idea.id)} title="Delete">✕</button>
                        <span className="lib-card-arrow">→</span>
                      </div>
                    </div>

                    <p className="lib-card-summary">
                      {idea.summary?.slice(0, 140)}{idea.summary?.length > 140 ? '...' : ''}
                    </p>

                    <div className="lib-card-footer">
                      <span className="lib-viability" style={{ color: scoreColor }}>{score}% viable</span>
                      <span className="lib-open-hint">tap to open →</span>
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
              <p className="lib-confirm-text">This will permanently remove the idea and all its memos.</p>
              <div className="lib-confirm-btns">
                <button className="lib-confirm-cancel" onClick={() => setConfirmId(null)}>Cancel</button>
                <button className="lib-confirm-delete" onClick={handleDeleteConfirm}>Yes, delete</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}