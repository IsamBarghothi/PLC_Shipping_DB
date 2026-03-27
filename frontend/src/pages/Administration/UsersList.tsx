import { Box, Table, Thead, Tbody, Tr, Th, Td, Heading, HStack, IconButton, Spinner, useToast, Badge, Button } from '@chakra-ui/react'
import { MdAdd, MdDelete } from 'react-icons/md'
import { useUsers, useDeleteUser } from '../../hooks/useUsers'
import { useNavigate } from 'react-router-dom'

function UsersList() {
  const navigate = useNavigate()
  const toast = useToast()
  const { users, loading, refetch } = useUsers()
  const { delete: deleteUser } = useDeleteUser()

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(id)
        toast({ title: 'Success', description: 'User deleted successfully', status: 'success' })
        refetch()
      } catch (err) {
        toast({ title: 'Error', description: 'Failed to delete user', status: 'error' })
      }
    }
  }

  if (loading) return <Spinner />

  return (
    <Box>
      <HStack justify="space-between" mb={6}>
        <Heading size="lg">Users Management</Heading>
        <Button leftIcon={<MdAdd />} colorScheme="brand" onClick={() => navigate('/users/new')}>
          Add User
        </Button>
      </HStack>

      <Box bg="white" borderRadius="lg" shadow="sm" overflowX="auto">
        <Table variant="simple">
          <Thead>
            <Tr>
              <Th>ID</Th>
              <Th>Username</Th>
              <Th>Role</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {users.map((u) => (
              <Tr key={u.id}>
                <Td>{u.id}</Td>
                <Td fontWeight="medium">{u.username}</Td>
                <Td>
                  <Badge colorScheme={u.role === 'Admin' ? 'red' : 'green'}>{u.role}</Badge>
                </Td>
                <Td>
                  <IconButton
                    aria-label="Delete user"
                    icon={<MdDelete />}
                    size="sm"
                    colorScheme="red"
                    variant="ghost"
                    onClick={() => handleDelete(u.id)}
                  />
                </Td>
              </Tr>
            ))}
            {users.length === 0 && (
              <Tr>
                <Td colSpan={4} textAlign="center" py={4}>No users found.</Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </Box>
    </Box>
  )
}

export default UsersList
