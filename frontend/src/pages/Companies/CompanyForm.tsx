import { useState, useEffect } from 'react'
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Select,
  VStack,
  HStack,
  Heading,
  useToast,
  Spinner,
} from '@chakra-ui/react'
import { useNavigate, useParams } from 'react-router-dom'
import { useCreateCompany, useUpdateCompany, useCompany } from '../../hooks/useCompanies'

interface CompanyFormProps {
  mode: 'create' | 'edit'
}

function CompanyForm({ mode }: CompanyFormProps) {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const toast = useToast()
  
  // FIXED: Added name_ar and changed company_type to type
  const [formData, setFormData] = useState({
    name_en: '',
    name_ar: '', 
    registration_number: '',
    tax_id: '',
    type: '', 
    status: 'Active', 
  })
  const [isLoading, setIsLoading] = useState(false)

  const { company, loading: companyLoading } = useCompany(mode === 'edit' ? Number(id) : 0)
  const { create } = useCreateCompany()
  const { update } = useUpdateCompany()

  useEffect(() => {
    if (mode === 'edit' && company) {
      setFormData({
        name_en: company.name_en,
        name_ar: company.name_ar || '', // Added mapping for Arabic name
        registration_number: company.registration_number,
        tax_id: company.tax_id || '',
        type: company.type, 
        status: company.status,
      })
    }
  }, [company, mode])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (mode === 'create') {
        await create(formData)
        toast({
          title: 'Success',
          description: 'Company created successfully',
          status: 'success',
        })
      } else {
        await update(Number(id), formData)
        toast({
          title: 'Success',
          description: 'Company updated successfully',
          status: 'success',
        })
      }
      navigate('/companies')
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save company',
        status: 'error',
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (mode === 'edit' && companyLoading) return <Spinner />

  return (
    <Box maxW="600px">
      <Heading mb={6}>{mode === 'create' ? 'Create Company' : 'Edit Company'}</Heading>

      <form onSubmit={handleSubmit}>
        <VStack spacing={4}>
          
          <FormControl isRequired>
            <FormLabel>Company Name (English)</FormLabel>
            <Input
              name="name_en"
              value={formData.name_en}
              onChange={handleChange}
              placeholder="Enter company name"
            />
          </FormControl>

          {/* ADDED: Arabic Name Field (Not required, based on your schemas.py) */}
          <FormControl>
            <FormLabel>Company Name (Arabic)</FormLabel>
            <Input
              name="name_ar"
              value={formData.name_ar}
              onChange={handleChange}
              placeholder="أدخل اسم الشركة"
              dir="rtl" 
              textAlign="right"
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Registration Number</FormLabel>
            <Input
              name="registration_number"
              value={formData.registration_number}
              onChange={handleChange}
              placeholder="Enter registration number"
            />
          </FormControl>

          <FormControl>
            <FormLabel>Tax ID</FormLabel>
            <Input
              name="tax_id"
              value={formData.tax_id}
              onChange={handleChange}
              placeholder="Enter tax ID"
            />
          </FormControl>

          {/* FIXED: Options now match the database ENUMs exactly */}
          <FormControl isRequired>
            <FormLabel>Company Type</FormLabel>
            <Select name="type" value={formData.type} onChange={handleChange}>
              <option value="">Select a type</option>
              <option value="Importer">Importer</option>
              <option value="Exporter">Exporter</option>
              <option value="Shipping Line">Shipping Line</option>
            </Select>
          </FormControl>

          {/* FIXED: Status now matches Active/Suspended */}
          <FormControl isRequired>
            <FormLabel>Status</FormLabel>
            <Select name="status" value={formData.status} onChange={handleChange}>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </Select>
          </FormControl>

          <HStack spacing={4} pt={4}>
            <Button colorScheme="brand" type="submit" isLoading={isLoading} loadingText="Saving...">
              Save Company
            </Button>
            <Button variant="outline" onClick={() => navigate('/companies')}>
              Cancel
            </Button>
          </HStack>
        </VStack>
      </form>
    </Box>
  )
}

export default CompanyForm