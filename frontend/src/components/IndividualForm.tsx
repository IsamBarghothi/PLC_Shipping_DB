import { useState, useEffect } from 'react'
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  HStack,
  Heading,
  useToast,
  Spinner,
  Image,
} from '@chakra-ui/react'
import { useNavigate, useParams } from 'react-router-dom'
import { useCreateIndividual, useUpdateIndividual, useIndividual } from '../hooks/useIndividuals'
import { uploadFile } from '../utils/api'

interface IndividualFormProps {
  mode: 'create' | 'edit'
}

function IndividualForm({ mode }: IndividualFormProps) {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const toast = useToast()
  
  // These perfectly match your schemas.py
  const [formData, setFormData] = useState({
    national_id: '',
    full_name_en: '',
    full_name_ar: '',
    home_address: '',
    photo_url: '',
  })
  const [mobiles, setMobiles] = useState<string[]>([''])
  const [emails, setEmails] = useState<string[]>([''])
  
  const [isSaving, setIsSaving] = useState(false)

  const { individual, loading: individualLoading } = useIndividual(mode === 'edit' ? Number(id) : 0)
  const { create } = useCreateIndividual()
  const { update } = useUpdateIndividual()

  useEffect(() => {
    if (mode === 'edit' && individual) {
      setFormData({
        national_id: individual.national_id,
        full_name_en: individual.full_name_en,
        full_name_ar: individual.full_name_ar || '',
        home_address: individual.home_address || '',
        photo_url: individual.photo_url || '',
      })
      setMobiles(individual.mobile ? individual.mobile.split(', ') : [''])
      setEmails(individual.email ? individual.email.split(', ') : [''])
    }
  }, [individual, mode])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    try {
      toast({ title: 'Uploading photo...', status: 'info', duration: 2000 })
      const url = await uploadFile(file)
      setFormData((prev) => ({ ...prev, photo_url: url }))
      toast({ title: 'Upload successful', status: 'success', duration: 2000 })
    } catch (err) {
      toast({ title: 'Upload failed', description: 'Could not upload the image.', status: 'error' })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const payload = {
        ...formData,
        mobile: mobiles.filter(m => m.trim() !== '').join(', '),
        email: emails.filter(e => e.trim() !== '').join(', '),
      }

      if (mode === 'create') {
        await create(payload)
        toast({ title: 'Success', description: 'Individual created successfully', status: 'success' })
      } else {
        await update(Number(id), payload)
        toast({ title: 'Success', description: 'Individual updated successfully', status: 'success' })
      }
      navigate('/individuals') // Redirect back to list
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save individual. Check National ID for duplicates.', status: 'error' })
    } finally {
      setIsSaving(false)
    }
  }

  if (mode === 'edit' && individualLoading) return <Spinner />

  return (
    <Box maxW="600px">
      <Heading mb={6}>{mode === 'create' ? 'Add New Individual' : 'Edit Individual'}</Heading>

      <form onSubmit={handleSubmit}>
        <VStack spacing={4}>
          
          <FormControl isRequired>
            <FormLabel>National ID</FormLabel>
            <Input
              name="national_id"
              value={formData.national_id}
              onChange={handleChange}
              placeholder="Enter unique National ID"
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Full Name (English)</FormLabel>
            <Input
              name="full_name_en"
              value={formData.full_name_en}
              onChange={handleChange}
              placeholder="Enter full name"
            />
          </FormControl>

          <FormControl>
            <FormLabel>Full Name (Arabic)</FormLabel>
            <Input
              name="full_name_ar"
              value={formData.full_name_ar}
              onChange={handleChange}
              placeholder="الاسم الكامل"
              dir="rtl"
              textAlign="right"
            />
          </FormControl>

          <FormControl>
            <FormLabel>Home Address</FormLabel>
            <Input
              name="home_address"
              value={formData.home_address}
              onChange={handleChange}
              placeholder="Enter home address"
            />
          </FormControl>

          <FormControl>
            <FormLabel>ID Photo / Profile Image</FormLabel>
            <VStack align="start" spacing={3}>
              {formData.photo_url && (
                <Image src={formData.photo_url} alt="ID Photo" maxH="150px" objectFit="cover" borderRadius="md" shadow="sm" />
              )}
              <Input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                p={1}
              />
            </VStack>
          </FormControl>

          <FormControl>
            <FormLabel>Mobile Numbers</FormLabel>
            <VStack align="stretch" spacing={2}>
              {mobiles.map((m, i) => (
                <HStack key={i}>
                  <Input value={m} onChange={(e) => {
                    const newM = [...mobiles]; newM[i] = e.target.value; setMobiles(newM)
                  }} placeholder="Enter mobile number" />
                  {mobiles.length > 1 && <Button size="sm" onClick={() => setMobiles(mobiles.filter((_, idx) => idx !== i))}>X</Button>}
                </HStack>
              ))}
              <Button size="sm" onClick={() => setMobiles([...mobiles, ''])}>+ Add Another Mobile</Button>
            </VStack>
          </FormControl>

          <FormControl>
            <FormLabel>Email Addresses</FormLabel>
            <VStack align="stretch" spacing={2}>
              {emails.map((email, i) => (
                <HStack key={i}>
                  <Input type="email" value={email} onChange={(e) => {
                    const newE = [...emails]; newE[i] = e.target.value; setEmails(newE)
                  }} placeholder="Enter email address" />
                  {emails.length > 1 && <Button size="sm" onClick={() => setEmails(emails.filter((_, idx) => idx !== i))}>X</Button>}
                </HStack>
              ))}
              <Button size="sm" onClick={() => setEmails([...emails, ''])}>+ Add Another Email</Button>
            </VStack>
          </FormControl>

          <HStack spacing={4} pt={4}>
            <Button colorScheme="brand" type="submit" isLoading={isSaving} loadingText="Saving...">
              Save Individual
            </Button>
            <Button variant="outline" onClick={() => navigate('/individuals')}>
              Cancel
            </Button>
          </HStack>
          
        </VStack>
      </form>
    </Box>
  )
}

export default IndividualForm