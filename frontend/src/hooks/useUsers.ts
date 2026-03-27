import { useState, useEffect } from 'react'
import apiClient from '../utils/api'
import type { User, AuditLog } from '../types'

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.get('/users/')
      setUsers(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  return { users, loading, error, refetch: fetchUsers }
}

export const useCreateUser = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const create = async (data: any) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.post('/users/', data)
      return response.data
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to create user'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { create, loading, error }
}

export const useDeleteUser = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const delete_ = async (id: number) => {
    setLoading(true)
    setError(null)
    try {
      await apiClient.delete(`/users/${id}`)
      return true
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to delete user'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { delete: delete_, loading, error }
}

export const useAuditLogs = () => {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchLogs()
  }, [])

  const fetchLogs = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.get('/audit-logs/')
      setLogs(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch audit logs')
    } finally {
      setLoading(false)
    }
  }

  return { logs, loading, error, refetch: fetchLogs }
}
