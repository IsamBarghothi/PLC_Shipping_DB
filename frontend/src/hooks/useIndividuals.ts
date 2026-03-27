import { useState, useEffect } from 'react'
import apiClient from '../utils/api'
import type { Individual } from '../types'

export const useIndividuals = () => {
  const [individuals, setIndividuals] = useState<Individual[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchIndividuals()
  }, [])

  const fetchIndividuals = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.get('/individuals/')
      setIndividuals(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch individuals')
    } finally {
      setLoading(false)
    }
  }

  return { individuals, loading, error, refetch: fetchIndividuals }
}

export const useIndividual = (id: number) => {
  const [individual, setIndividual] = useState<Individual | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (id) fetchIndividual(id)
  }, [id])

  const fetchIndividual = async (indId: number) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.get(`/individuals/${indId}`)
      setIndividual(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch individual')
    } finally {
      setLoading(false)
    }
  }

  return { individual, loading, error, refetch: () => fetchIndividual(id) }
}

export const useCreateIndividual = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const create = async (data: any) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.post('/individuals/', data)
      return response.data
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to create individual'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { create, loading, error }
}

export const useUpdateIndividual = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const update = async (id: number, data: any) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.put(`/individuals/${id}`, data)
      return response.data
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to update individual'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { update, loading, error }
}

export const useDeleteIndividual = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const delete_ = async (id: number) => {
    setLoading(true)
    setError(null)
    try {
      await apiClient.delete(`/individuals/${id}`)
      return true
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to delete individual'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { delete: delete_, loading, error }
}
