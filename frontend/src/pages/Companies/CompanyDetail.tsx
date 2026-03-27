import { Box, Heading, Button, HStack, Spinner, Card, CardBody, Grid, GridItem, Text, useToast, Tabs, TabList, TabPanels, Tab, TabPanel, VStack, Input, Select, Badge, IconButton, Image } from '@chakra-ui/react'
import { useParams, useNavigate } from 'react-router-dom'
import { MdEdit, MdDelete, MdArrowBack } from 'react-icons/md'
import { useCompany, useDeleteCompany, useCompanyAddresses, useCompanyDocuments, useCompanyRepresentatives } from '../../hooks/useCompanies'
import { useIndividuals } from '../../hooks/useIndividuals'
import { uploadFile } from '../../utils/api'
import { useState, useEffect } from 'react'

function CompanyDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const companyId = Number(id)
  
  const { company, loading } = useCompany(companyId)
  const { delete: deleteCompany } = useDeleteCompany()
  const { individuals } = useIndividuals()

  const { getAddresses, createAddress, deleteAddress } = useCompanyAddresses()
  const { getDocuments, createDocument, deleteDocument } = useCompanyDocuments()
  const { getRepresentatives, createRepresentative, deleteRepresentative } = useCompanyRepresentatives()

  const [addresses, setAddresses] = useState<any[]>([])
  const [documents, setDocuments] = useState<any[]>([])
  const [representatives, setRepresentatives] = useState<any[]>([])

  const loadDeps = async () => {
    try {
      const [addrs, docs, reps] = await Promise.all([getAddresses(), getDocuments(), getRepresentatives()])
      setAddresses(addrs.filter((a: any) => a.company_id === companyId))
      setDocuments(docs.filter((d: any) => d.company_id === companyId))
      setRepresentatives(reps.filter((r: any) => r.company_id === companyId))
    } catch {
      toast({ title: 'Error', description: 'Failed to load company details', status: 'error' })
    }
  }

  useEffect(() => {
    if (companyId) loadDeps()
    // eslint-disable-next-line
  }, [companyId])

  // Form states
  const [newAddr, setNewAddr] = useState({ city: '', governorate: '', address_line: '', is_primary: false })
  const [newDoc, setNewDoc] = useState({ doc_type: 'License', file_url: '', expiry_date: '' })
  const [newRep, setNewRep] = useState({ individual_id: '', role: 'Staff', active: true })

  const handleDelete = async () => {
    if (!company) return
    if (window.confirm('Delete this company entirely?')) {
      try {
        await deleteCompany(company.id)
        toast({ title: 'Success', description: 'Company deleted', status: 'success' })
        navigate('/companies')
      } catch { toast({ title: 'Error', status: 'error' }) }
    }
  }

  const handleAddAddress = async () => {
    await createAddress({ company_id: companyId, ...newAddr })
    setNewAddr({ city: '', governorate: '', address_line: '', is_primary: false })
    loadDeps()
  }

  const handleAddDoc = async () => {
    await createDocument({ company_id: companyId, ...newDoc, expiry_date: newDoc.expiry_date || undefined })
    setNewDoc({ doc_type: 'License', file_url: '', expiry_date: '' })
    loadDeps()
  }

  const handleDocFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    try {
      toast({ title: 'Uploading document...', status: 'info', duration: 2000 })
      const url = await uploadFile(e.target.files[0])
      setNewDoc({...newDoc, file_url: url})
      toast({ title: 'Upload successful', status: 'success', duration: 2000 })
    } catch {
      toast({ title: 'Upload failed', status: 'error' })
    }
  }

  const handleAddRep = async () => {
    await createRepresentative({ company_id: companyId, individual_id: Number(newRep.individual_id), role: newRep.role, active: newRep.active })
    setNewRep({ individual_id: '', role: 'Staff', active: true })
    loadDeps()
  }

  if (loading) return <Spinner />
  if (!company) return <Text>Company not found</Text>

  return (
    <Box pb={10}>
      <HStack justify="space-between" mb={6}>
        <Button leftIcon={<MdArrowBack />} variant="ghost" onClick={() => navigate('/companies')}>
          Back
        </Button>
        <HStack>
          <Button colorScheme="blue" leftIcon={<MdEdit />} onClick={() => navigate(`/companies/${company.id}/edit`)}>
            Edit Company
          </Button>
          <Button colorScheme="red" leftIcon={<MdDelete />} onClick={handleDelete}>
            Delete
          </Button>
        </HStack>
      </HStack>

      <Card mb={8}>
        <CardBody>
          <Heading size="md" mb={6}>
            {company.name_en} {company.name_ar && <span dir="rtl" style={{textAlign: 'right'}}>- {company.name_ar}</span>}
          </Heading>
          <Grid templateColumns="repeat(3, 1fr)" gap={6}>
            <GridItem>
              <Text fontSize="sm" color="gray.600">Registration Number</Text>
              <Text fontWeight="500">{company.registration_number}</Text>
            </GridItem>
            <GridItem>
              <Text fontSize="sm" color="gray.600">Tax ID</Text>
              <Text fontWeight="500">{company.tax_id}</Text>
            </GridItem>
            <GridItem>
              <Text fontSize="sm" color="gray.600">Status</Text>
              <Badge colorScheme={company.status === 'Active' ? 'green' : 'red'}>{company.status}</Badge>
            </GridItem>
          </Grid>
        </CardBody>
      </Card>

      <Tabs variant="enclosed" colorScheme="brand">
        <TabList>
          <Tab>Representatives ({representatives.length})</Tab>
          <Tab>Addresses ({addresses.length})</Tab>
          <Tab>Documents ({documents.length})</Tab>
        </TabList>

        <TabPanels bg="white" shadow="sm" borderRadius="md" mt={-px}>
          {/* REPRESENTATIVES */}
          <TabPanel>
            <HStack align="start" spacing={8}>
              <Box flex={2}>
                <VStack align="stretch" spacing={3}>
                  {representatives.map(r => {
                    const ind = individuals.find(i => i.id === r.individual_id)
                    return (
                      <Card key={r.id} size="sm" variant="outline">
                        <CardBody>
                          <HStack justify="space-between">
                            <Box>
                              <Text fontWeight="bold">{ind ? ind.full_name_en : `ID: ${r.individual_id}`}</Text>
                              <Badge colorScheme="blue" mr={2}>{r.role}</Badge>
                              <Badge colorScheme={r.active ? 'green' : 'gray'}>{r.active ? 'Active' : 'Inactive'}</Badge>
                            </Box>
                            <IconButton aria-label="Delete" icon={<MdDelete/>} size="sm" colorScheme="red" variant="ghost" onClick={async () => { await deleteRepresentative(r.id); loadDeps(); }} />
                          </HStack>
                        </CardBody>
                      </Card>
                    )
                  })}
                  {representatives.length === 0 && <Text color="gray.500">No representatives assigned.</Text>}
                </VStack>
              </Box>
              <Box flex={1} bg="gray.50" p={4} borderRadius="md">
                <Heading size="xs" mb={3}>Add Representative</Heading>
                <VStack spacing={3}>
                  <Select size="sm" placeholder="Select Person" value={newRep.individual_id} onChange={e => setNewRep({...newRep, individual_id: e.target.value})}>
                    {individuals.map(i => <option key={i.id} value={i.id}>{i.full_name_en}</option>)}
                  </Select>
                  <Select size="sm" value={newRep.role} onChange={e => setNewRep({...newRep, role: e.target.value})}>
                    <option value="Director">Director</option>
                    <option value="Agent">Agent</option>
                    <option value="Staff">Staff</option>
                  </Select>
                  <Button w="full" size="sm" colorScheme="brand" onClick={handleAddRep} isDisabled={!newRep.individual_id}>Assign</Button>
                </VStack>
              </Box>
            </HStack>
          </TabPanel>

          {/* ADDRESSES */}
          <TabPanel>
             <HStack align="start" spacing={8}>
              <Box flex={2}>
                <VStack align="stretch" spacing={3}>
                  {addresses.map(a => (
                      <Card key={a.id} size="sm" variant="outline">
                        <CardBody>
                          <HStack justify="space-between">
                            <Box>
                              <Text fontWeight="bold">{a.address_line}</Text>
                              <Text fontSize="sm">{a.city}, {a.governorate}</Text>
                              {a.is_primary && <Badge colorScheme="green">Primary</Badge>}
                            </Box>
                            <IconButton aria-label="Delete" icon={<MdDelete/>} size="sm" colorScheme="red" variant="ghost" onClick={async () => { await deleteAddress(a.id); loadDeps(); }} />
                          </HStack>
                        </CardBody>
                      </Card>
                  ))}
                  {addresses.length === 0 && <Text color="gray.500">No addresses added.</Text>}
                </VStack>
              </Box>
              <Box flex={1} bg="gray.50" p={4} borderRadius="md">
                <Heading size="xs" mb={3}>Add Address</Heading>
                <VStack spacing={3}>
                  <Input size="sm" placeholder="City" value={newAddr.city} onChange={e => setNewAddr({...newAddr, city: e.target.value})} />
                  <Input size="sm" placeholder="Governorate" value={newAddr.governorate} onChange={e => setNewAddr({...newAddr, governorate: e.target.value})} />
                  <Input size="sm" placeholder="Address Line" value={newAddr.address_line} onChange={e => setNewAddr({...newAddr, address_line: e.target.value})} />
                  <Button w="full" size="sm" colorScheme="brand" onClick={handleAddAddress} isDisabled={!newAddr.city || !newAddr.address_line}>Add Address</Button>
                </VStack>
              </Box>
            </HStack>
          </TabPanel>

          {/* DOCUMENTS */}
          <TabPanel>
             <HStack align="start" spacing={8}>
              <Box flex={2}>
                <VStack align="stretch" spacing={3}>
                  {documents.map(d => (
                      <Card key={d.id} size="sm" variant="outline">
                        <CardBody>
                          <HStack justify="space-between">
                            <Box>
                              <Badge colorScheme="purple" mb={1}>{d.doc_type}</Badge>
                              {d.file_url.match(/\.(jpeg|jpg|gif|png)$/i) ? (
                                <Image src={d.file_url} alt="Certificate" maxH="100px" objectFit="contain" mt={2} mb={2} borderRadius="md" border="1px solid" borderColor="gray.100" />
                              ) : (
                                <Text fontSize="sm" color="blue.500"><a href={d.file_url} target="_blank" rel="noreferrer">View File</a></Text>
                              )}
                              <Text fontSize="xs" color="gray.500">Expires: {d.expiry_date || 'N/A'}</Text>
                            </Box>
                            <IconButton aria-label="Delete" icon={<MdDelete/>} size="sm" colorScheme="red" variant="ghost" onClick={async () => { await deleteDocument(d.id); loadDeps(); }} />
                          </HStack>
                        </CardBody>
                      </Card>
                  ))}
                  {documents.length === 0 && <Text color="gray.500">No documents uploaded.</Text>}
                </VStack>
              </Box>
              <Box flex={1} bg="gray.50" p={4} borderRadius="md">
                <Heading size="xs" mb={3}>Add Document</Heading>
                <VStack spacing={3}>
                  <Select size="sm" value={newDoc.doc_type} onChange={e => setNewDoc({...newDoc, doc_type: e.target.value})}>
                    <option value="License">License</option>
                    <option value="Reg">Registration</option>
                    <option value="Cert">Certificate</option>
                  </Select>
                  <Input size="sm" type="file" onChange={handleDocFileUpload} p={1} />
                  {newDoc.file_url && <Text fontSize="xs" color="green.500">File attached successfully</Text>}
                  <Box w="full">
                    <Text fontSize="xs" mb={1}>Expiry Date</Text>
                    <Input size="sm" type="date" value={newDoc.expiry_date} onChange={e => setNewDoc({...newDoc, expiry_date: e.target.value})} />
                  </Box>
                  <Button w="full" size="sm" colorScheme="brand" onClick={handleAddDoc} isDisabled={!newDoc.file_url}>Add Document</Button>
                </VStack>
              </Box>
            </HStack>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  )
}

const px = '1px'; // Just a filler to fix mt={-px} above
export default CompanyDetail
