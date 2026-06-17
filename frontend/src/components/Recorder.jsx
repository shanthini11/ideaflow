import { useState, useCallback, useRef } from 'react'
import useRecorder from '../hooks/useRecorder'
import { transcribeAudio } from '../services/api'

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const BAR_COUNT = 24

export default function Recorder({ onTranscript, dark = false }) {
  const { state, transcript, audioUrl, error, duration, startRecording, stopRecording, reset } = useRecorder()
  const [bars, setBars] = useState(Array(BAR_COUNT).fill(4))
  const [editedTranscript, setEditedTranscript] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadState, setUploadState] = useState('idle') // idle | uploading | done | error
  const [uploadTranscript, setUploadTranscript] = useState('')
  const [uploadAudioUrl, setUploadAudioUrl] = useState('')
  const fileInputRef = useRef(null)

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
    setUploadState('idle')
    setUploadTranscript('')
    startRecording(handleWaveform)
  }

  const handleStop = () => {
    stopRecording()
    setBars(Array(BAR_COUNT).fill(4))
  }

  const handleUse = () => {
    const finalText = isEditing ? editedTranscript : transcript
    onTranscript?.(finalText, audioUrl)
    reset()
    setEditedTranscript('')
    setIsEditing(false)
  }

  const handleUploadUse = () => {
    const finalText = isEditing ? editedTranscript : uploadTranscript
    onTranscript?.(finalText, uploadAudioUrl)
    setUploadState('idle')
    setUploadTranscript('')
    setUploadAudioUrl('')
    setEditedTranscript('')
    setIsEditing(false)
  }

  const processAudioFile = async (file) => {
    if (!file) return
    const validTypes = ['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/x-m4a']
    const isAudio = validTypes.includes(file.type) || file.name.match(/\.(mp3|wav|m4a|ogg|webm|mp4|aac)$/i)
    if (!isAudio) {
      setUploadState('error')
      return
    }
    setUploadState('uploading')
    try {
      const res = await transcribeAudio(file)
      setUploadTranscript(res.data.transcript)
      setUploadAudioUrl(res.data.audio_url || '')
      setUploadState('done')
    } catch (e) {
      console.error(e)
      setUploadState('error')
    }
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    processAudioFile(file)
  }, [])

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true) }
  const handleDragLeave = () => setIsDragging(false)
  const handleFileInput = (e) => processAudioFile(e.target.files[0])

  const t = dark ? darkStyles : lightStyles
  const activeMode = uploadState !== 'idle' ? 'upload' : 'record'

  return (
    <div style={t.card}>

      {/* mode tabs */}
      {state === 'idle' && uploadState === 'idle' && (
        <div style={t.modeTabs}>
          <div style={t.modeTab}>🎙 Record</div>
          <div style={{ ...t.modeTab, opacity: 0.5, fontSize: 12 }}>or</div>
          <div style={t.modeTab}>📁 Upload file</div>
        </div>
      )}

      {/* recorder */}
      {activeMode === 'record' && (
        <>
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
              {state === 'error' && 'Microphone error'}
            </p>
          </div>

          {state === 'recording' && (
            <div style={t.waveform}>
              {bars.map((h, i) => <div key={i} style={{ ...t.bar, height: h }} />)}
            </div>
          )}

          {state === 'done' && transcript && (
            <TranscriptBox
              audioUrl={audioUrl}
              transcript={transcript}
              isEditing={isEditing}
              editedTranscript={editedTranscript}
              setEditedTranscript={setEditedTranscript}
              setIsEditing={setIsEditing}
              onUse={handleUse}
              onReset={() => { reset(); setIsEditing(false) }}
              t={t}
              dark={dark}
            />
          )}

          {state === 'error' && (
            <div style={t.errorBox}>
              <p style={t.errorText}>{error}</p>
              <button onClick={reset} style={t.btnGhost}>Try again</button>
            </div>
          )}
        </>
      )}

      {/* drag & drop zone — always visible when idle */}
      {state === 'idle' && uploadState === 'idle' && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          style={{
            ...t.dropZone,
            ...(isDragging ? t.dropZoneActive : {}),
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm,.mp4,.aac"
            style={{ display: 'none' }}
            onChange={handleFileInput}
          />
          <div style={t.dropIcon}>{isDragging ? '⬇' : '📎'}</div>
          <p style={t.dropText}>
            {isDragging ? 'Drop to transcribe' : 'Drag & drop a voice memo here'}
          </p>
          <p style={t.dropSub}>or click to browse · mp3, wav, m4a, webm</p>
        </div>
      )}

      {/* upload states */}
      {uploadState === 'uploading' && (
        <div style={{ ...t.center, marginTop: 16 }}>
          <Spinner dark={dark} />
          <p style={{ ...t.timer, marginTop: 10 }}>Transcribing your file...</p>
        </div>
      )}

      {uploadState === 'done' && uploadTranscript && (
        <TranscriptBox
          audioUrl={uploadAudioUrl}
          transcript={uploadTranscript}
          isEditing={isEditing}
          editedTranscript={editedTranscript}
          setEditedTranscript={setEditedTranscript}
          setIsEditing={setIsEditing}
          onUse={handleUploadUse}
          onReset={() => { setUploadState('idle'); setUploadTranscript(''); setIsEditing(false) }}
          resetLabel="Upload another"
          t={t}
          dark={dark}
        />
      )}

      {uploadState === 'error' && (
        <div style={t.errorBox}>
          <p style={t.errorText}>Please upload an audio file (mp3, wav, m4a, webm)</p>
          <button onClick={() => setUploadState('idle')} style={t.btnGhost}>Try again</button>
        </div>
      )}
    </div>
  )
}

function TranscriptBox({ audioUrl, transcript, isEditing, editedTranscript, setEditedTranscript, setIsEditing, onUse, onReset, resetLabel = 'Re-record', t, dark }) {
  return (
    <div style={t.transcriptBox}>
      {audioUrl && (
        <div style={t.audioRow}>
          <span style={t.audioLabel}>🎙 Recording</span>
          <audio src={audioUrl} controls style={t.audio} />
        </div>
      )}
      <div style={t.transcriptHeader}>
        <span style={t.transcriptLabel}>Transcript</span>
        {!isEditing && (
          <button onClick={() => { setEditedTranscript(transcript); setIsEditing(true) }} style={t.editBtn}>✎ Edit</button>
        )}
      </div>
      {isEditing ? (
        <>
          <textarea value={editedTranscript} onChange={e => setEditedTranscript(e.target.value)} style={t.textarea} rows={4} autoFocus />
          <button onClick={() => setIsEditing(false)} style={t.cancelEdit}>Cancel edit</button>
        </>
      ) : (
        <p style={t.transcriptText}>{transcript}</p>
      )}
      <div style={t.row}>
        <button onClick={onUse} style={t.btnPrimary}>Structure this idea →</button>
        <button onClick={onReset} style={t.btnGhost}>{resetLabel}</button>
      </div>
    </div>
  )
}

function MicIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
    <div style={{ width: 24, height: 24, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)', borderTopColor: dark ? '#c87aff' : '#6366f1', animation: 'spin 0.8s linear infinite' }} />
  )
}

const darkStyles = {
  card: { width: '100%' },
  modeTabs: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, justifyContent: 'center' },
  modeTab: { fontSize: 12, color: 'rgba(240,237,232,0.4)', fontWeight: 300 },
  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 },
  micBtn: { width: 80, height: 80, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.06)', color: '#f0ede8', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.15s' },
  micBtnActive: { background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.3)', color: '#fca5a5' },
  micBtnDisabled: { opacity: 0.5, cursor: 'not-allowed' },
  timer: { fontSize: 13, color: 'rgba(240,237,232,0.4)', margin: 0, fontWeight: 300 },
  waveform: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, height: 60, marginTop: 20 },
  bar: { width: 3, background: '#fca5a5', borderRadius: 2, transition: 'height 0.08s ease' },
  dropZone: {
    marginTop: 16, padding: '20px 16px', border: '1px dashed rgba(255,255,255,0.15)', borderRadius: 14,
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
    cursor: 'pointer', transition: 'all 0.2s', background: 'rgba(255,255,255,0.02)',
  },
  dropZoneActive: { borderColor: '#c87aff', background: 'rgba(200,122,255,0.08)' },
  dropIcon: { fontSize: 22, marginBottom: 2 },
  dropText: { fontSize: 13, color: 'rgba(240,237,232,0.5)', fontWeight: 300 },
  dropSub: { fontSize: 11, color: 'rgba(240,237,232,0.25)', fontWeight: 300 },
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
  dropZone: { ...darkStyles.dropZone, border: '1px dashed rgba(0,0,0,0.15)', background: 'rgba(0,0,0,0.02)' },
  dropZoneActive: { borderColor: '#6366f1', background: 'rgba(99,102,241,0.06)' },
  dropText: { ...darkStyles.dropText, color: 'rgba(26,23,20,0.5)' },
  dropSub: { ...darkStyles.dropSub, color: 'rgba(26,23,20,0.3)' },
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
  modeTab: { ...darkStyles.modeTab, color: 'rgba(26,23,20,0.4)' },
}