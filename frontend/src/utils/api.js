import axios from 'axios'

const api = axios.create({ baseURL: '' })

export const getElements    = () => api.get('/elements')
export const getElement     = (symbol) => api.get(`/elements/${symbol}`)
export const getCompound    = (id) => api.get(`/compounds/${id}`)
export const searchCompounds = (params) => api.get('/compounds/search', { params })

export const getCompatibleElements = (composition, confidenceFilter = null) =>
  api.post('/reactions/compatible-elements', { composition, confidence_filter: confidenceFilter })

export const getAtomCounts = (composition, element, confidenceFilter = null) =>
  api.post('/reactions/atom-counts', { composition, element, confidence_filter: confidenceFilter })

export const resolveCompound = (composition) =>
  api.post('/reactions/resolve', { composition })

