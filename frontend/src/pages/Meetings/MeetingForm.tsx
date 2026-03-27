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
} from '@chakra-ui/react'
import { useNavigate, useParams } from 'react-router-dom'
import { useCreateMeeting, useUpdateMeeting, useMeeting } from '../../hooks/useMeetings'

interface MeetingFormProps {
  mode: 'create' | 'edit'
}

function MeetingForm({ mode }: MeetingFormProps) {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const toast = useToast()
  
  const [formData, setFormData] = useState({
    title: '',
    meeting_date: '',
    location: '',
    minutes_pdf_url: '',
  })
  const [isSaving, setIsSaving] = useState(false)

  const { meeting, loading: meetingLoading } = useMeeting(mode === 'edit' ? Number(id) : 0)
  const { create } = useCreateMeeting()
  const { update } = useUpdateMeeting()

  useEffect(() => {
    if (mode === 'edit' && meeting) {
      setFormData({
        title: meeting.title,
        meeting_date: meeting.meeting_date ? meeting.meeting_date.substring(0, 16) : '', // format for datetime-local
        location: meeting.location || '',
        minutes_pdf_url: meeting.minutes_pdf_url || '',
      })
    }
  }, [meeting, mode])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const payload = {
        ...formData,
        meeting_date: formData.meeting_date ? new Date(formData.meeting_date).toISOString() : undefined
      }

      if (mode === 'create') {
        const newMeeting = await create(payload)
        toast({ title: 'Success', description: 'Meeting created successfully', status: 'success' })
        navigate(`/meetings/${newMeeting.id}`)
      } else {
        await update(Number(id), payload)
        toast({ title: 'Success', description: 'Meeting updated successfully', status: 'success' })
        navigate(`/meetings/${id}`)
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save meeting', status: 'error' })
    } finally {
      setIsSaving(false)
    }
  }

  if (mode === 'edit' && meetingLoading) return <Spinner />

  return (
    <Box maxW="600px">
      <Heading mb={6}>{mode === 'create' ? 'Schedule New Meeting' : 'Edit Meeting'}</Heading>

      <form onSubmit={handleSubmit}>
        <VStack spacing={4}>
          
          <FormControl isRequired>
            <FormLabel>Title</FormLabel>
            <Input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Q3 Stakeholder Review"
            />
          </FormControl>

          <FormControl>
            <FormLabel>Meeting Date & Time</FormLabel>
            <Input
              type="datetime-local"
              name="meeting_date"
              value={formData.meeting_date}
              onChange={handleChange}
            />
          </FormControl>

          <FormControl>
            <FormLabel>Location / Meeting Link</FormLabel>
            <Input
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Room 101 or Zoom link"
            />
          </FormControl>

          <FormControl>
            <FormLabel>Minutes Document URL</FormLabel>
            <Input
              name="minutes_pdf_url"
              value={formData.minutes_pdf_url}
              onChange={handleChange}
              placeholder="https://.../minutes.pdf"
            />
          </FormControl>

          <HStack spacing={4} pt={4}>
            <Button colorScheme="brand" type="submit" isLoading={isSaving} loadingText="Saving...">
              Save Meeting
            </Button>
            <Button variant="outline" onClick={() => navigate('/meetings')}>
              Cancel
            </Button>
          </HStack>
          
        </VStack>
      </form>
    </Box>
  )
}

export default MeetingForm
