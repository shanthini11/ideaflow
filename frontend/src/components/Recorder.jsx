import { useState, useCallback } from 'react'
import useRecorder from '../hooks/useRecorder'

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const BAR_COUNT = 24

export default function Recorder({ onTranscript, onAudioUrl, dark = false }) {
  const { state, transcript, audioUrl, error, duration, startRecording, stopRecording, reset } = useRecorder()
  const [bars, setBars] = useState(Array(BAR_COUNT).fill(4))
  const [editedTranscript, setEditedTranscript] = useState('')
  const [isEditing, setIsEditing] = useState(false)

  const handleWaveform = useCallback((data) => {
    const step = Math.floor(data.length / BAR_COUNT)
    setBars(Array.from({ length: BAR_COUNT }, (_, i) => {
      const val = data[i * step] || 0
      return Math.max(4, (val / 255) * 52)
    }))
  }, [])

  const handleStart = () => {
    setEditedTranscript('')
    setIsEditing(false)
    startRecording(handleWaveform)
  }

  const handleStop = () => {
    stopRecording()
    setBars(Array(BAR_COUNT).fill(4))
  }

  const handleUse = () => {
    const finalText = isEditing ? editedTranscript : transcript
    onTranscript?.(finalText)
    onAudioUrl?.(audioUrl)
    reset()
    setEditedTranscript('')
    setIsEditing(false)
  }

  const t = dark ? darkStyles : lightStyles

  return (
    <div style={t.card}>
      <div style={t.center}>
        <button
          onClick={state === 'recording' ? handleStop : handleStart}
          disabled={state === 'transcribing'}
          style={{
            ...t.micBtn,
            ...(state === 'recording' ? t.micBtnActive : {}),
            ...(state === 'transcribing' ? t.micBtnDisabled : {}),
          }}
        >
          {state === 'transcribing' ? <Spinner dark={dark} />
            : state === 'recording' ? <StopIcon />
            : <MicIcon />}
        </button>

        <p style={t.timer}>
          {state === 'recording' && fmt(duration)}
          {state === 'transcribing' && 'Transcribing…'}
          {state === 'idle' && 'Tap to record your idea'}
          {state === 'done' && 'Transcription complete'}
          {state === 'error' && 'Error'}
        </p>
      </div>

      {state === 'recording' && (
        <div style={t.waveform}>
          {bars.map((h, i) => (
            <div key={i} style={{ ...t.bar, height: h }} />
          ))}
        </div>
      )}

      {state === 'done' && transcript && (
        <div style={t.transcriptBox}>

          {audioUrl && (
            <div style={t.audioRow}>
              <span style={t.audioLabel}>🎙 Your recording</span>
              <audio src={audioUrl} controls style={t.audio} />
            </div>
          )}

          <div style={t.transcriptHeader}>
            <span style={t.transcriptLabel}>Transcript</span>
            {!isEditing && (
              <button onClick={() => { setEditedTranscript(transcript); setIsEditing(true) }}
                style={t.editBtn}>✎ Edit</button>
            )}
          </div>

          {isEditing ? (
            <>
              <textarea
                value={editedTranscript}
                onChange={e => setEditedTranscript(e.target.value)}
                style={t.textarea}
                rows={4}
                autoFocus
              />
              <button onClick={() => setIsEditing(false)} style={t.cancelEdit}>
                Cancel edit
              </button>
            </>
          ) : (
            <p style={t.transcriptText}>{transcript}</p>
          )}

          <div style={t.row}>
            <button onClick={handleUse} style={t.btnPrimary}>
              Structure this idea →
            </button>
            <button onClick={() => { reset(); setIsEditing(false) }} style={t.btnGhost}>
              Re-record
            </button>
          </div>
        </div>
      )}

      {state === 'error' && (
        <div style={t.errorBox}>
          <p style={t.errorText}>{error}</p>
          <button onClick={reset} style={t.btnGhost}>Try again</button>
        </div>
      )}
    </div>
  )
}

function MicIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="2" width="6" height="12" rx="3"/>
      <path d="M5 10a7 7 0 0 0 14 0"/>
      <line x1="12" y1="19" x2="12" y2="22"/>
      <line x1="8" y1="22" x2="16" y2="22"/>
    </svg>
  )
}

function StopIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <rect x="4" y="4" width="16" height="16" rx="3"/>
    </svg>
  )
}

function Spinner({ dark }) {
  return (
    <div style={{
      width: 24, height: 24, borderRadius: '50%',
      border: '2px solid rgba(255,255,255,0.1)',
      borderTopColor: dark ? '#c87aff' : '#6366f1',
      animation: 'spin 0.8s linear infinite',
    }} />
  )
}

const darkStyles = {
  card: { width: '100%' },
  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 },
  micBtn: { width: 80, height: 80, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.06)', color: '#f0ede8', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.15s' },
  micBtnActive: { background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.3)', color: '#fca5a5' },
  micBtnDisabled: { opacity: 0.5, cursor: 'not-allowed' },
  timer: { fontSize: 13, color: 'rgba(240,237,232,0.4)', margin: 0, fontWeight: 300 },
  waveform: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, height: 60, marginTop: 20 },
  bar: { width: 3, background: '#fca5a5', borderRadius: 2, transition: 'height 0.08s ease' },
  transcriptBox: { marginTop: 20 },
  audioRow: { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14, padding: '10px 12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 10 },
  audioLabel: { fontSize: 11, color: 'rgba(240,237,232,0.35)', letterSpacing: '0.5px' },
  audio: { width: '100%', height: 32, accentColor: '#c87aff' },
  transcriptHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  transcriptLabel: { fontSize: 11, color: 'rgba(240,237,232,0.3)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  editBtn: { fontSize: 12, color: '#c87aff', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', padding: 0 },
  transcriptText: { fontSize: 14, color: 'rgba(240,237,232,0.75)', lineHeight: 1.65, marginBottom: 14, fontWeight: 300 },
  textarea: { width: '100%', fontSize: 14, color: '#f0ede8', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(200,122,255,0.3)', borderRadius: 10, padding: '10px 12px', lineHeight: 1.65, fontFamily: 'DM Sans, sans-serif', resize: 'vertical', marginBottom: 8, outline: 'none' },
  cancelEdit: { fontSize: 12, color: 'rgba(240,237,232,0.3)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', marginBottom: 12, padding: 0, display: 'block' },
  row: { display: 'flex', gap: 8, marginTop: 4 },
  btnPrimary: { flex: 1, padding: '10px 16px', background: 'linear-gradient(135deg, #c87aff, #7ab4ff)', color: '#fff', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' },
  btnGhost: { padding: '10px 16px', background: 'rgba(255,255,255,0.04)', color: 'rgba(240,237,232,0.45)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: 13, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' },
  errorBox: { marginTop: 20, padding: '12px 16px', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.2)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  errorText: { fontSize: 13, color: '#fca5a5', margin: 0 },
}

const lightStyles = {
  ...darkStyles,
  micBtn: { ...darkStyles.micBtn, background: '#f9fafb', border: '1px solid #e5e7eb', color: '#111827' },
  micBtnActive: { background: '#fee2e2', border: '1px solid #fca5a5', color: '#dc2626' },
  timer: { ...darkStyles.timer, color: '#6b7280' },
  bar: { ...darkStyles.bar, background: '#dc2626' },
  transcriptText: { ...darkStyles.transcriptText, color: '#111827' },
  textarea: { ...darkStyles.textarea, color: '#111827', background: '#f9fafb', border: '1px solid #6366f1' },
  transcriptLabel: { ...darkStyles.transcriptLabel, color: '#9ca3af' },
  editBtn: { ...darkStyles.editBtn, color: '#6366f1' },
  cancelEdit: { ...darkStyles.cancelEdit, color: '#9ca3af' },
  btnPrimary: { ...darkStyles.btnPrimary, background: '#6366f1' },
  btnGhost: { ...darkStyles.btnGhost, color: '#6b7280', border: '1px solid #e5e7eb', background: 'transparent' },
  audioRow: { ...darkStyles.audioRow, background: '#f9fafb', border: '1px solid #e5e7eb' },
  audioLabel: { ...darkStyles.audioLabel, color: '#9ca3af' },
  errorBox: { ...darkStyles.errorBox, background: '#fef2f2', border: '1px solid #fecaca' },
  errorText: { ...darkStyles.errorText, color: '#dc2626' },
}