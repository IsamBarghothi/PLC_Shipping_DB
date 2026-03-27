import { useState, useMemo, useRef } from 'react'
import {
  Box,
  Button,
  Heading,
  Input,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  HStack,
  VStack,
  Select,
  Spinner,
  Card,
  CardBody,
  useToast,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
} from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'
import { MdAdd, MdEdit, MdDelete, MdDownload } from 'react-icons/md'
import { useCompanies, useDeleteCompany } from '../../hooks/useCompanies'
import Papa from 'papaparse'

function CompaniesList() {
  const { companies, loading, refetch } = useCompanies()
  const { delete: deleteCompany } = useDeleteCompany()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const cancelRef = useRef(null)
  const toast = useToast()

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const matchesSearch =
        company.name_en.toLowerCase().includes(search.toLowerCase()) ||
        company.registration_number.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = !statusFilter || company.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [companies, search, statusFilter])

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await deleteCompany(deleteId)
      toast({
        title: 'Success',
        description: 'Company deleted successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      })
      refetch()
      onClose()
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to delete company',
        status: 'error',
        duration: 3000,
        isClosable: true,
      })
    }
  }

  const handleExport = () => {
    const csv = Papa.unparse(filteredCompanies)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'companies.csv'
    a.click()
  }

  if (loading) {
    return <Spinner />
  }

  return (
    <Box>
      <HStack justify="space-between" mb={6}>
        <Heading size="lg">Companies</Heading>
        <RouterLink to="/companies/new">
          <Button colorScheme="brand" leftIcon={<MdAdd />}>
            Add Company
          </Button>
        </RouterLink>
      </HStack>

      <Card mb={6}>
        <CardBody>
          <VStack spacing={4} align="stretch">
            <Input
              placeholder="Search by name or registration number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <HStack>
              <Select
                placeholder="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </Select>
              <Button leftIcon={<MdDownload />} onClick={handleExport}>
                Export CSV
              </Button>
            </HStack>
          </VStack>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <Box overflowX="auto">
            <Table variant="simple">
              <Thead bg="gray.100">
                <Tr>
                  <Th>Name</Th>
                  <Th>Registration #</Th>
                  <Th>Tax ID</Th>
                  <Th>Type</Th>
                  <Th>Status</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {filteredCompanies.map((company) => (
                  <Tr key={company.id} _hover={{ bg: 'gray.50' }}>
                    <Td fontWeight="500">{company.name_en}</Td>
                    <Td>{company.registration_number}</Td>
                    <Td>{company.tax_id}</Td>
                    <Td>{company.type}</Td>
                    <Td>
                      <Box
                        as="span"
                        px={2}
                        py={1}
                        borderRadius="md"
                        fontSize="sm"
                        fontWeight="500"
                        bg={company.status === 'Active' ? 'green.100' : 'red.100'}
                        color={company.status === 'Active' ? 'green.800' : 'red.800'}
                      >
                        {company.status}
                      </Box>
                    </Td>
                    <Td>
                      <HStack spacing={2}>
                        <RouterLink to={`/companies/${company.id}`}>
                          <Button size="sm" variant="ghost" colorScheme="blue">
                            View
                          </Button>
                        </RouterLink>
                        <RouterLink to={`/companies/${company.id}/edit`}>
                          <Button size="sm" leftIcon={<MdEdit />} variant="ghost" colorScheme="blue">
                            Edit
                          </Button>
                        </RouterLink>
                        <Button
                          size="sm"
                          leftIcon={<MdDelete />}
                          variant="ghost"
                          colorScheme="red"
                          onClick={() => {
                            setDeleteId(company.id)
                            onOpen()
                          }}
                        >
                          Delete
                        </Button>
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
        </CardBody>
      </Card>

      <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose}>
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Delete Company
            </AlertDialogHeader>
            <AlertDialogBody>Are you sure? This action cannot be undone.</AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onClose}>
                Cancel
              </Button>
              <Button colorScheme="red" onClick={handleDelete} ml={3}>
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  )
}

export default CompaniesList
