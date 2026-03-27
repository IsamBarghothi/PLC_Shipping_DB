import { Box, Heading, Button, HStack, Spinner, Card, CardBody, Text, useToast, Badge, VStack, Input, Select, Image } from '@chakra-ui/react'
import { useParams, useNavigate } from 'react-router-dom'
import { MdArrowBack } from 'react-icons/md'
import { useMeeting, useMeetingDeps, useUpdateMeeting } from '../../hooks/useMeetings'
import { useIndividuals } from '../../hooks/useIndividuals'
import { uploadFile } from '../../utils/api'
import { useState, useEffect } from 'react'
import type { MeetingAttendee, MeetingAgendaItem, ActionItem } from '../../types'

function MeetingDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const meetingId = Number(id)
  const toast = useToast()
  
  const { meeting, loading: meetingLoading, refetch: refetchMeeting } = useMeeting(meetingId)
  const { update: updateMeeting } = useUpdateMeeting()
  const { individuals } = useIndividuals()
  
  const { 
    getAttendees, createAttendee, deleteAttendee,
    getAgendaItems, createAgendaItem, deleteAgendaItem,
    getActionItems, createActionItem, deleteActionItem
  } = useMeetingDeps()

  const [attendees, setAttendees] = useState<MeetingAttendee[]>([])
  const [agenda, setAgenda] = useState<MeetingAgendaItem[]>([])
  const [actions, setActions] = useState<ActionItem[]>([])

  const loadDeps = async () => {
    try {
      const [att, ag, ac] = await Promise.all([getAttendees(), getAgendaItems(), getActionItems()])
      setAttendees(att.filter((a: any) => a.meeting_id === meetingId))
      setAgenda(ag.filter((a: any) => a.meeting_id === meetingId))
      // actions are linked to agenda items, so we filter actions whose agenda_item_id is in our agenda list
      const agendaIds = ag.filter((a: any) => a.meeting_id === meetingId).map((a: any) => a.id)
      setActions(ac.filter((a: any) => agendaIds.includes(a.agenda_item_id)))
    } catch {
      toast({ title: 'Error', description: 'Failed to load meeting details', status: 'error' })
    }
  }

  useEffect(() => {
    if (meetingId) loadDeps()
    // eslint-disable-next-line
  }, [meetingId])

  // Simple state for quick forms
  const [newAttendee, setNewAttendee] = useState({ individual_id: '', role: 'Member', present: true })
  const [newAgenda, setNewAgenda] = useState({ sequence_no: 1, title: '', decision_text: '' })
  const [newAction, setNewAction] = useState({ agenda_item_id: '', assigned_to_id: '', description: '', status: 'Open' })

  const handleAddAttendee = async () => {
    try {
      await createAttendee({ meeting_id: meetingId, individual_id: Number(newAttendee.individual_id), role: newAttendee.role, present: newAttendee.present })
      setNewAttendee({ individual_id: '', role: 'Member', present: true })
      loadDeps()
    } catch { toast({ title: 'Error', status: 'error' }) }
  }

  const handleAddAgenda = async () => {
    try {
      await createAgendaItem({ meeting_id: meetingId, ...newAgenda })
      setNewAgenda({ sequence_no: agenda.length + 2, title: '', decision_text: '' })
      loadDeps()
    } catch { toast({ title: 'Error', status: 'error' }) }
  }

  const handleAddAction = async () => {
    try {
      await createActionItem({ 
        agenda_item_id: Number(newAction.agenda_item_id), 
        assigned_to_id: Number(newAction.assigned_to_id), 
        description: newAction.description, 
        status: newAction.status 
      })
      setNewAction({ agenda_item_id: '', assigned_to_id: '', description: '', status: 'Open' })
      loadDeps()
    } catch { toast({ title: 'Error', status: 'error' }) }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !meeting) return;
    try {
      toast({ title: 'Uploading attachment...', status: 'info', duration: 2000 })
      const url = await uploadFile(e.target.files[0])
      
      const currentAttachments = meeting.attachments ? meeting.attachments.split(',').map(s => s.trim()).filter(Boolean) : []
      const newAttachments = [...currentAttachments, url].join(',')
      
      await updateMeeting(meeting.id, { ...meeting, attachments: newAttachments })
      toast({ title: 'Upload successful', status: 'success', duration: 2000 })
      refetchMeeting()
    } catch {
      toast({ title: 'Upload failed', status: 'error' })
    }
  }

  const handleDeleteAttachment = async (urlToRemove: string) => {
    if (!meeting || !window.confirm('Delete this attachment?')) return;
    try {
      const currentAttachments = meeting.attachments ? meeting.attachments.split(',').map(s => s.trim()).filter(Boolean) : []
      const newAttachments = currentAttachments.filter(u => u !== urlToRemove).join(',')
      await updateMeeting(meeting.id, { ...meeting, attachments: newAttachments })
      toast({ title: 'Attachment removed', status: 'success' })
      refetchMeeting()
    } catch {
      toast({ title: 'Failed to delete', status: 'error' })
    }
  }


  if (meetingLoading) return <Spinner />
  if (!meeting) return <Text>Meeting not found</Text>

  return (
    <Box pb={10}>
      <Button mb={4} leftIcon={<MdArrowBack />} variant="ghost" onClick={() => navigate('/meetings')}>Back to Meetings</Button>
      <Card mb={6}>
        <CardBody>
          <Heading size="md" mb={2}>{meeting.title}</Heading>
          <Text color="gray.600">Date: {meeting.meeting_date ? new Date(meeting.meeting_date).toLocaleString() : '-'}</Text>
          <Text color="gray.600">Location: {meeting.location || '-'}</Text>
          
          <Box mt={4} pt={4} borderTop="1px solid" borderColor="gray.100">
            <Heading size="xs" color="gray.500" mb={3}>Meeting Attachments</Heading>
            <VStack align="start" spacing={2}>
              {meeting.attachments && meeting.attachments.split(',').map(s => s.trim()).filter(Boolean).map((url, i) => (
                <HStack key={i} bg="gray.50" p={2} borderRadius="md" w="full" justify="space-between" align="start">
                  <Box>
                    {url.match(/\.(jpeg|jpg|gif|png)$/i) ? (
                      <Image src={url} alt={`Attachment ${i + 1}`} maxH="120px" objectFit="contain" borderRadius="md" border="1px solid" borderColor="gray.200" />
                    ) : (
                      <Text fontSize="sm" color="blue.500" isTruncated maxW="80%">
                        <a href={url} target="_blank" rel="noreferrer">Attachment {i + 1}</a>
                      </Text>
                    )}
                  </Box>
                  <Button size="xs" colorScheme="red" variant="ghost" onClick={() => handleDeleteAttachment(url)}>x</Button>
                </HStack>
              ))}
              <Input type="file" size="sm" onChange={handleFileUpload} p={1} maxW="300px" />
            </VStack>
          </Box>
        </CardBody>
      </Card>

      <HStack align="start" spacing={6}>
        {/* ATTENDEES COLUMN */}
        <Box flex={1}>
          <Heading size="sm" mb={4}>Attendees</Heading>
          <VStack align="stretch" spacing={3}>
            {attendees.map(a => {
              const person = individuals.find(i => i.id === a.individual_id)
              return (
                <Card key={a.id} size="sm">
                  <CardBody>
                    <HStack justify="space-between">
                      <Box>
                        <Text fontWeight="bold">{person ? person.full_name_en : `ID: ${a.individual_id}`}</Text>
                        <Badge colorScheme="blue">{a.role}</Badge>
                        <Badge ml={2} colorScheme={a.present ? 'green' : 'red'}>{a.present ? 'Present' : 'Absent'}</Badge>
                      </Box>
                      <Button size="xs" colorScheme="red" onClick={async () => { await deleteAttendee(a.id); loadDeps(); }}>Remove</Button>
                    </HStack>
                  </CardBody>
                </Card>
              )
            })}
            <Card bg="gray.50" size="sm">
              <CardBody>
                <VStack spacing={2}>
                  <Select size="sm" placeholder="Select Person" value={newAttendee.individual_id} onChange={(e) => setNewAttendee({...newAttendee, individual_id: e.target.value})}>
                    {individuals.map(i => <option key={i.id} value={i.id}>{i.full_name_en}</option>)}
                  </Select>
                  <Select size="sm" value={newAttendee.role} onChange={(e) => setNewAttendee({...newAttendee, role: e.target.value})}>
                    <option value="Member">Member</option>
                    <option value="Chair">Chair</option>
                    <option value="Observer">Observer</option>
                  </Select>
                  <Button size="sm" onClick={handleAddAttendee} w="full" colorScheme="brand" isDisabled={!newAttendee.individual_id}>Add Attendee</Button>
                </VStack>
              </CardBody>
            </Card>
          </VStack>
        </Box>

        {/* AGENDA & ACTION ITEMS COLUMN */}
        <Box flex={2}>
          <Heading size="sm" mb={4}>Agenda Items</Heading>
          <VStack align="stretch" spacing={4}>
            {agenda.map(ag => (
              <Card key={ag.id} size="sm" variant="outline">
                <CardBody>
                  <HStack justify="space-between" mb={2}>
                    <Heading size="xs">#{ag.sequence_no} - {ag.title}</Heading>
                    <Button size="xs" colorScheme="red" variant="ghost" onClick={async () => { await deleteAgendaItem(ag.id); loadDeps(); }}>Remove</Button>
                  </HStack>
                  <Text fontSize="sm" color="gray.600" mb={3}>{ag.decision_text}</Text>
                  
                  {/* Action Items for this Agenda */}
                  <Box pl={4} borderLeft="2px solid" borderColor="gray.200">
                    <Heading size="xs" color="gray.500" mb={2}>Action Items</Heading>
                    {actions.filter(ac => ac.agenda_item_id === ag.id).map(ac => {
                      const person = individuals.find(i => i.id === ac.assigned_to_id)
                      return (
                        <HStack key={ac.id} justify="space-between" bg="white" p={2} mb={1} borderRadius="md" shadow="sm">
                          <Box>
                            <Badge mr={2} colorScheme={ac.status === 'Open' ? 'red' : ac.status === 'Done' ? 'green' : 'yellow'}>{ac.status}</Badge>
                            <Text as="span" fontSize="sm">{ac.description} (Assigned to: {person?.full_name_en || ac.assigned_to_id})</Text>
                          </Box>
                          <Button size="xs" colorScheme="red" variant="ghost" onClick={async () => { await deleteActionItem(ac.id); loadDeps(); }}>x</Button>
                        </HStack>
                      )
                    })}
                  </Box>
                </CardBody>
              </Card>
            ))}
            
            {/* Add Agenda Item */}
            <Card bg="gray.50" size="sm">
              <CardBody>
                <Heading size="xs" mb={3}>Add Agenda Item</Heading>
                <HStack spacing={2} mb={2}>
                  <Input size="sm" w="80px" type="number" placeholder="Seq" value={newAgenda.sequence_no} onChange={e => setNewAgenda({...newAgenda, sequence_no: Number(e.target.value)})} />
                  <Input size="sm" placeholder="Title" value={newAgenda.title} onChange={e => setNewAgenda({...newAgenda, title: e.target.value})} />
                </HStack>
                <Input size="sm" mb={2} placeholder="Decision / Notes" value={newAgenda.decision_text} onChange={e => setNewAgenda({...newAgenda, decision_text: e.target.value})} />
                <Button size="sm" w="full" colorScheme="brand" onClick={handleAddAgenda} isDisabled={!newAgenda.title}>Add Agenda Item</Button>
              </CardBody>
            </Card>

            {/* Add Action Item */}
            <Card bg="gray.50" size="sm" mt={4}>
              <CardBody>
                <Heading size="xs" mb={3}>Assign New Action Item</Heading>
                {agenda.length === 0 ? (
                  <Text fontSize="sm" color="gray.500">Please add an Agenda Item above first. Action items must be assigned to an Agenda Item.</Text>
                ) : (
                  <VStack spacing={2}>
                    <Select size="sm" placeholder="Select Agenda Item" value={newAction.agenda_item_id} onChange={e => setNewAction({...newAction, agenda_item_id: e.target.value})}>
                      {agenda.map(ag => <option key={ag.id} value={ag.id}>{ag.title}</option>)}
                    </Select>
                    <Select size="sm" placeholder="Assign To" value={newAction.assigned_to_id} onChange={e => setNewAction({...newAction, assigned_to_id: e.target.value})}>
                      {individuals.map(i => <option key={i.id} value={i.id}>{i.full_name_en}</option>)}
                    </Select>
                    <Input size="sm" placeholder="Action description" value={newAction.description} onChange={e => setNewAction({...newAction, description: e.target.value})} />
                    <Button size="sm" colorScheme="blue" w="full" onClick={handleAddAction} isDisabled={!newAction.agenda_item_id || !newAction.assigned_to_id || !newAction.description}>Add Action Item</Button>
                  </VStack>
                )}
              </CardBody>
            </Card>

          </VStack>
        </Box>
      </HStack>
    </Box>
  )
}

export default MeetingDetail
