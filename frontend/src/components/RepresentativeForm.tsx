import { useState } from 'react'
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Select,
  Input,
  VStack,
  HStack,
  Heading,
  useToast,
} from '@chakra-ui/react'
import { useNavigate } from 'react-router-dom'
import { useCompanyRepresentatives, useCompanies } from '../hooks/useCompanies'
import { useIndividuals } from '../hooks/useIndividuals'

function RepresentativeForm() {
  const navigate = useNavigate()
  const toast = useToast()
  
  // Fetch existing companies and people for the dropdowns
  const { companies } = useCompanies()
  const { individuals } = useIndividuals()
  const { createRepresentative } = useCompanyRepresentatives()
  const loading = false; // Add simple loading state if needed

  const [formData, setFormData] = useState({
    company_id: '',
    individual_id: '',
    role: '',
    start_date: '',
    active: true,
  })

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // Convert string IDs to numbers for the backend
      await createRepresentative({
        company_id: Number(formData.company_id),
        individual_id: Number(formData.individual_id),
        role: formData.role,
        start_date: formData.start_date || undefined,
        active: formData.active,
      })
      toast({ title: 'Success', description: 'Representative linked successfully', status: 'success' })
      navigate('/companies') // Go back to companies list
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to link representative', status: 'error' })
    }
  }

  return (
    <Box maxW="600px">
      <Heading mb={6}>Assign Representative to Company</Heading>

      <form onSubmit={handleSubmit}>
        <VStack spacing={4}>
          
          <FormControl isRequired>
            <FormLabel>Select Company</FormLabel>
            <Select name="company_id" value={formData.company_id} onChange={handleChange}>
              <option value="">-- Choose a Company --</option>
              {companies.map(c => (
                <option key={c.id} value={c.id}>{c.name_en} ({c.registration_number})</option>
              ))}
            </Select>
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Select Individual</FormLabel>
            <Select name="individual_id" value={formData.individual_id} onChange={handleChange}>
              <option value="">-- Choose a Person --</option>
              {individuals.map(i => (
                <option key={i.id} value={i.id}>{i.full_name_en} ({i.national_id})</option>
              ))}
            </Select>
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Role / Title</FormLabel>
            <Select name="role" value={formData.role} onChange={handleChange}>
              <option value="">-- Select Role --</option>
              <option value="Director">Director</option>
              <option value="Agent">Agent</option>
              <option value="Staff">Staff</option>
            </Select>
          </FormControl>

          <FormControl>
            <FormLabel>Start Date</FormLabel>
            <Input type="date" name="start_date" value={formData.start_date} onChange={handleChange} />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Status</FormLabel>
            <Select name="active" value={formData.active.toString()} onChange={(e) => setFormData(prev => ({ ...prev, active: e.target.value === 'true' }))}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Select>
          </FormControl>

          <HStack spacing={4} pt={4}>
            <Button colorScheme="brand" type="submit" isLoading={loading} loadingText="Saving...">
              Link Representative
            </Button>
            <Button variant="outline" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </HStack>
          
        </VStack>
      </form>
    </Box>
  )
}

export default RepresentativeForm