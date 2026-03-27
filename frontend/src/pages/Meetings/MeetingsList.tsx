import { Box, Button, Table, Thead, Tbody, Tr, Th, Td, Heading, HStack, IconButton, Spinner, useToast } from '@chakra-ui/react'
import { MdAdd, MdEdit, MdDelete } from 'react-icons/md'
import { useNavigate } from 'react-router-dom'
import { useMeetings, useDeleteMeeting } from '../../hooks/useMeetings'

function MeetingsList() {
  const navigate = useNavigate()
  const toast = useToast()
  const { meetings, loading, refetch } = useMeetings()
  const { delete: deleteMeeting } = useDeleteMeeting()

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this meeting and all its agenda items/attendees?')) {
      try {
        await deleteMeeting(id)
        toast({ title: 'Success', description: 'Meeting deleted successfully', status: 'success' })
        refetch()
      } catch (err) {
        toast({ title: 'Error', description: 'Failed to delete meeting', status: 'error' })
      }
    }
  }

  if (loading) return <Spinner />

  return (
    <Box>
      <HStack justify="space-between" mb={6}>
        <Heading size="lg">Meetings</Heading>
        <Button leftIcon={<MdAdd />} colorScheme="brand" onClick={() => navigate('/meetings/new')}>
          Add Meeting
        </Button>
      </HStack>

      <Box bg="white" borderRadius="lg" shadow="sm" overflowX="auto">
        <Table variant="simple">
          <Thead>
            <Tr>
              <Th>Title</Th>
              <Th>Date</Th>
              <Th>Location</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {meetings.map((m) => (
              <Tr key={m.id}>
                <Td fontWeight="medium">
                  <Button variant="link" colorScheme="blue" onClick={() => navigate(`/meetings/${m.id}`)}>
                    {m.title}
                  </Button>
                </Td>
                <Td>{m.meeting_date ? new Date(m.meeting_date).toLocaleString() : '-'}</Td>
                <Td>{m.location || '-'}</Td>
                <Td>
                  <HStack spacing={2}>
                    <IconButton
                      aria-label="Edit meeting"
                      icon={<MdEdit />}
                      size="sm"
                      colorScheme="blue"
                      variant="ghost"
                      onClick={() => navigate(`/meetings/${m.id}/edit`)}
                    />
                    <IconButton
                      aria-label="Delete meeting"
                      icon={<MdDelete />}
                      size="sm"
                      colorScheme="red"
                      variant="ghost"
                      onClick={() => handleDelete(m.id)}
                    />
                  </HStack>
                </Td>
              </Tr>
            ))}
            {meetings.length === 0 && (
              <Tr>
                <Td colSpan={4} textAlign="center" py={4}>No meetings found.</Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </Box>
    </Box>
  )
}

export default MeetingsList
