import { useState, useRef, useCallback } from 'react'
import { transcribeAudio } from '../services/api'

function getSupportedMimeType() {
  const types = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ]
  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) return type
  }
  return ''
}

export default function useRecorder() {
  const [state, setState] = useState('idle')
  const [transcript, setTranscript] = useState('')
  const [audioUrl, setAudioUrl] = useState(null)
  const [error, setError] = useState(null)
  const [duration, setDuration] = useState(0)

  const mediaRecorder = useRef(null)
  const chunks = useRef([])
  const timerRef = useRef(null)
  const animFrameRef = useRef(null)
  const mimeTypeRef = useRef('')

  const startRecording = useCallback(async (onWaveformData) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const ctx = new AudioContext()
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 64
      source.connect(analyser)

      const drawWave = () => {
        const data = new Uint8Array(analyser.frequencyBinCount)
        analyser.getByteFrequencyData(data)
        onWaveformData?.(Array.from(data))
        animFrameRef.current = requestAnimationFrame(drawWave)
      }
      drawWave()

      const mimeType = getSupportedMimeType()
      mimeTypeRef.current = mimeType
      console.log('Using mimeType:', mimeType)

      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {})
      mediaRecorder.current = recorder
      chunks.current = []

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.current.push(e.data)
      }

      recorder.onstop = async () => {
        cancelAnimationFrame(animFrameRef.current)
        stream.getTracks().forEach(t => t.stop())
        ctx.close()

        const blob = new Blob(chunks.current, {
          type: mimeTypeRef.current || 'audio/webm'
        })
        console.log('Blob created:', blob.size, blob.type)

        // set local URL immediately so audio player shows right away
        const localUrl = URL.createObjectURL(blob)
        setAudioUrl(localUrl)
        console.log('Local audio URL set:', localUrl)

        setState('transcribing')
        try {
          const res = await transcribeAudio(blob)
          console.log('Transcribe response:', res.data)
          setTranscript(res.data.transcript)
          // upgrade to cloud URL if available
          if (res.data.audio_url) {
            setAudioUrl(res.data.audio_url)
            console.log('Cloud audio URL set:', res.data.audio_url)
          }
          setState('done')
        } catch (err) {
          console.error('Transcription error:', err)
          setError('Transcription failed. Check your API key.')
          setState('error')
        }
      }

      recorder.start()
      setState('recording')
      setDuration(0)
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000)

    } catch (err) {
      console.error('Mic error:', err)
      setError('Microphone access denied.')
      setState('error')
    }
  }, [])

  const stopRecording = useCallback(() => {
    clearInterval(timerRef.current)
    mediaRecorder.current?.stop()
  }, [])

  const reset = useCallback(() => {
    setTranscript('')
    setAudioUrl(null)
    setError(null)
    setDuration(0)
    setState('idle')
  }, [])

  return { state, transcript, audioUrl, error, duration, startRecording, stopRecording, reset }
}