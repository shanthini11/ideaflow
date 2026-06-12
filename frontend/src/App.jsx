import { useState, useEffect } from 'react'
import Home from './pages/Home'
import Library from './pages/Library'

export default function App() {
  const [page, setPage] = useState('home')

  useEffect(() => {
    if (window.location.pathname === '/library') setPage('library')
    else setPage('home')
  }, [])

  window.navigateTo = (path) => {
    window.history.pushState({}, '', path)
    setPage(path === '/library' ? 'library' : 'home')
  }

  return page === 'library' ? <Library /> : <Home />
}