import { useState, useEffect } from 'react'
import Home from './pages/Home'
import Library from './pages/Library'
import Login from './pages/Login'
import { supabase } from './lib/supabase'

export default function App() {
  const [page, setPage] = useState('home')
  const [theme, setTheme] = useState('dark')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    // check existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setAuthLoading(false)
    })

    // listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (window.location.pathname === '/library') setPage('library')
    else setPage('home')
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.body.style.background = theme === 'dark' ? '#0d0d0f' : '#f5f2ee'
  }, [theme])

  window.navigateTo = (path) => {
    window.history.pushState({}, '', path)
    setPage(path === '/library' ? 'library' : 'home')
  }

  window.toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')
  window.getTheme = () => theme
  window.signOut = () => supabase.auth.signOut()
  window.getUser = () => user

  if (authLoading) return (
    <div style={{ minHeight: '100vh', background: '#0d0d0f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 24, height: 24, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)', borderTopColor: '#c87aff', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  if (!user) return <Login />

  if (page === 'library') return <Library theme={theme} user={user} />
  return <Home theme={theme} user={user} />
}