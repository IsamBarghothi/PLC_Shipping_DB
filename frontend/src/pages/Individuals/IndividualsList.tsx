import { Box, Button, Table, Thead, Tbody, Tr, Th, Td, Heading, HStack, IconButton, Spinner, useToast } from '@chakra-ui/react'
import { MdAdd, MdEdit, MdDelete } from 'react-icons/md'
import { useNavigate } from 'react-router-dom'
import { useIndividuals, useDeleteIndividual } from '../../hooks/useIndividuals'

function IndividualsList() {
  const navigate = useNavigate()
  const toast = useToast()
  const { individuals, loading, refetch } = useIndividuals()
  const { delete: deleteIndividual } = useDeleteIndividual()

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this individual?')) {
      try {
        await deleteIndividual(id)
        toast({ title: 'Success', description: 'Individual deleted successfully.', status: 'success' })
        refetch()
      } catch (err) {
        toast({ title: 'Error', description: 'Failed to delete individual.', status: 'error' })
      }
    }
  }

  if (loading) return <Spinner />

  return (
    <Box>
      <HStack justify="space-between" mb={6}>
        <Heading size="lg">Individuals</Heading>
        <Button leftIcon={<MdAdd />} colorScheme="brand" onClick={() => navigate('/individuals/new')}>
          Add Individual
        </Button>
      </HStack>

      <Box bg="white" borderRadius="lg" shadow="sm" overflowX="auto">
        <Table variant="simple">
          <Thead>
            <Tr>
              <Th>National ID</Th>
              <Th>Full Name (En)</Th>
              <Th>Full Name (Ar)</Th>
              <Th>Mobile</Th>
              <Th>Email</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {individuals.map((ind) => (
              <Tr key={ind.id}>
                <Td fontWeight="medium">{ind.national_id}</Td>
                <Td>{ind.full_name_en}</Td>
                <Td>{ind.full_name_ar || '-'}</Td>
                <Td>{ind.mobile || '-'}</Td>
                <Td>{ind.email || '-'}</Td>
                <Td>
                  <HStack spacing={2}>
                    <IconButton
                      aria-label="Edit individual"
                      icon={<MdEdit />}
                      size="sm"
                      colorScheme="blue"
                      variant="ghost"
                      onClick={() => navigate(`/individuals/${ind.id}/edit`)}
                    />
                    <IconButton
                      aria-label="Delete individual"
                      icon={<MdDelete />}
                      size="sm"
                      colorScheme="red"
                      variant="ghost"
                      onClick={() => handleDelete(ind.id)}
                    />
                  </HStack>
                </Td>
              </Tr>
            ))}
            {individuals.length === 0 && (
              <Tr>
                <Td colSpan={6} textAlign="center" py={4}>
                  No individuals found.
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </Box>
    </Box>
  )
}

export default IndividualsList
