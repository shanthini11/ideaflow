import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:8000/api' })

export const transcribeAudio = (audioBlob) => {
  const form = new FormData()
  form.append('file', audioBlob, 'recording.webm')
  return api.post('/transcribe', form)
}

export const structureIdea = (transcript, existing_ideas = []) =>
  api.post('/structure', { transcript, existing_ideas })

export const getIdeas = () => api.get('/ideas')
export const getIdea  = (id) => api.get(`/ideas/${id}`)
export const deleteIdea = (id) => api.delete(`/ideas/${id}`)