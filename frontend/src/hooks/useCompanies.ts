import { useState, useEffect } from 'react'
import apiClient from '../utils/api'
import type { Company, CompanyAddress, CompanyDocument, CompanyRepresentative } from '../types'

export const useCompanies = () => {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCompanies()
  }, [])

  const fetchCompanies = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.get('/companies/')
      setCompanies(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch companies')
    } finally {
      setLoading(false)
    }
  }

  return { companies, loading, error, refetch: fetchCompanies }
}

export const useCompany = (id: number) => {
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (id) fetchCompany(id)
  }, [id])

  const fetchCompany = async (companyId: number) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.get(`/companies/${companyId}`)
      setCompany(response.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch company')
    } finally {
      setLoading(false)
    }
  }

  return { company, loading, error, refetch: () => fetchCompany(id) }
}

export const useCreateCompany = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const create = async (data: any) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.post('/companies/', data)
      return response.data
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to create company'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { create, loading, error }
}

export const useUpdateCompany = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const update = async (id: number, data: any) => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.put(`/companies/${id}`, data)
      return response.data
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to update company'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { update, loading, error }
}

export const useDeleteCompany = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const delete_ = async (id: number) => {
    setLoading(true)
    setError(null)
    try {
      await apiClient.delete(`/companies/${id}`)
      return true
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || 'Failed to delete company'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { delete: delete_, loading, error }
}

// ==============
// COMPANY ADDRESSES
// ==============
export const useCompanyAddresses = () => {
  const getAddresses = async () => {
    const response = await apiClient.get('/company-addresses/');
    return response.data as CompanyAddress[];
  }
  const createAddress = async (data: any) => {
    const response = await apiClient.post('/company-addresses/', data);
    return response.data as CompanyAddress;
  }
  const deleteAddress = async (id: number) => {
    await apiClient.delete(`/company-addresses/${id}`);
    return true;
  }
  return { getAddresses, createAddress, deleteAddress }
}

// ==============
// COMPANY DOCUMENTS
// ==============
export const useCompanyDocuments = () => {
  const getDocuments = async () => {
    const response = await apiClient.get('/company-documents/');
    return response.data as CompanyDocument[];
  }
  const createDocument = async (data: any) => {
    const response = await apiClient.post('/company-documents/', data);
    return response.data as CompanyDocument;
  }
  const deleteDocument = async (id: number) => {
    await apiClient.delete(`/company-documents/${id}`);
    return true;
  }
  return { getDocuments, createDocument, deleteDocument }
}

// ==============
// COMPANY REPRESENTATIVES
// ==============
export const useCompanyRepresentatives = () => {
  const getRepresentatives = async () => {
    const response = await apiClient.get('/company-representatives/');
    return response.data as CompanyRepresentative[];
  }
  const createRepresentative = async (data: any) => {
    const response = await apiClient.post('/company-representatives/', data);
    return response.data as CompanyRepresentative;
  }
  const deleteRepresentative = async (id: number) => {
    await apiClient.delete(`/company-representatives/${id}`);
    return true;
  }
  return { getRepresentatives, createRepresentative, deleteRepresentative }
}
