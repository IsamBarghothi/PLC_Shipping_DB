import { useState } from 'react'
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
} from '@chakra-ui/react'
import { useNavigate } from 'react-router-dom'
import { useCreateUser } from '../../hooks/useUsers'

function UserForm() {
  const navigate = useNavigate()
  const toast = useToast()
  const { create, loading } = useCreateUser()
  
  const [formData, setFormData] = useState({
    username: '',
    password_hash: '', // Using password_hash as the password field for simplicity per schemas.py
    role: 'Staff',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await create(formData)
      toast({ title: 'Success', description: 'User created successfully', status: 'success' })
      navigate('/users')
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to create user / duplicate username', status: 'error' })
    }
  }

  return (
    <Box maxW="600px">
      <Heading mb={6}>Create New User</Heading>

      <form onSubmit={handleSubmit}>
        <VStack spacing={4}>
          <FormControl isRequired>
            <FormLabel>Username</FormLabel>
            <Input name="username" value={formData.username} onChange={handleChange} />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Password</FormLabel>
            <Input type="password" name="password_hash" value={formData.password_hash} onChange={handleChange} />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Role</FormLabel>
            <Select name="role" value={formData.role} onChange={handleChange}>
              <option value="Staff">Staff</option>
              <option value="Admin">Admin</option>
            </Select>
          </FormControl>

          <HStack spacing={4} pt={4}>
            <Button colorScheme="brand" type="submit" isLoading={loading} loadingText="Saving...">
              Create User
            </Button>
            <Button variant="outline" onClick={() => navigate('/users')}>
              Cancel
            </Button>
          </HStack>
        </VStack>
      </form>
    </Box>
  )
}

export default UserForm
