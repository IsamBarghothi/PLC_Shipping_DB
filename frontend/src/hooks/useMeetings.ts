import { useState, useEffect } from 'react'
import apiClient from '../utils/api'
import type { Meeting, MeetingAttendee, MeetingAgendaItem, ActionItem } from '../types'

export const useMeetings = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchMeetings()
  }, [])

  const fetchMeetings = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.get('/meetings/')
      setMeetings(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch meetings')
    } finally {
      setLoading(false)
    }
  }

  return { meetings, loading, error, refetch: fetchMeetings }
}

export const useMeeting = (id: number) => {
  const [meeting, setMeeting] = useState<Meeting | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (id) fetchMeeting(id)
  }, [id])

  const fetchMeeting = async (meetingId: number) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.get(`/meetings/${meetingId}`)
      setMeeting(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch meeting')
    } finally {
      setLoading(false)
    }
  }

  return { meeting, loading, error, refetch: () => fetchMeeting(id) }
}

export const useCreateMeeting = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const create = async (data: any) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.post('/meetings/', data)
      return response.data
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to create meeting'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { create, loading, error }
}

export const useUpdateMeeting = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const update = async (id: number, data: any) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.put(`/meetings/${id}`, data)
      return response.data
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to update meeting'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { update, loading, error }
}

export const useDeleteMeeting = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const delete_ = async (id: number) => {
    setLoading(true)
    setError(null)
    try {
      await apiClient.delete(`/meetings/${id}`)
      return true
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to delete meeting'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { delete: delete_, loading, error }
}

// ==============
// ATTENDEES, AGENDA, ACTION ITEMS
// ==============
export const useMeetingDeps = () => {
  const getAttendees = async () => {
    const response = await apiClient.get('/meeting-attendees/');
    return response.data as MeetingAttendee[];
  }
  const createAttendee = async (data: any) => {
    const response = await apiClient.post('/meeting-attendees/', data);
    return response.data as MeetingAttendee;
  }
  const deleteAttendee = async (id: number) => {
    await apiClient.delete(`/meeting-attendees/${id}`);
    return true;
  }

  const getAgendaItems = async () => {
    const response = await apiClient.get('/meeting-agenda-items/');
    return response.data as MeetingAgendaItem[];
  }
  const createAgendaItem = async (data: any) => {
    const response = await apiClient.post('/meeting-agenda-items/', data);
    return response.data as MeetingAgendaItem;
  }
  const deleteAgendaItem = async (id: number) => {
    await apiClient.delete(`/meeting-agenda-items/${id}`);
    return true;
  }

  const getActionItems = async () => {
    const response = await apiClient.get('/action-items/');
    return response.data as ActionItem[];
  }
  const createActionItem = async (data: any) => {
    const response = await apiClient.post('/action-items/', data);
    return response.data as ActionItem;
  }
  const updateActionItem = async (id: number, data: any) => {
    const response = await apiClient.put(`/action-items/${id}`, data);
    return response.data as ActionItem;
  }
  const deleteActionItem = async (id: number) => {
    await apiClient.delete(`/action-items/${id}`);
    return true;
  }

  return { 
    getAttendees, createAttendee, deleteAttendee,
    getAgendaItems, createAgendaItem, deleteAgendaItem,
    getActionItems, createActionItem, updateActionItem, deleteActionItem
  }
}
