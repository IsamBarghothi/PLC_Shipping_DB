import { Box, Table, Thead, Tbody, Tr, Th, Td, Heading, Spinner, Code } from '@chakra-ui/react'
import { useAuditLogs } from '../../hooks/useUsers'

function AuditLogsList() {
  const { logs, loading } = useAuditLogs()

  if (loading) return <Spinner />

  return (
    <Box>
      <Heading size="lg" mb={6}>Audit Logs</Heading>
      <Box bg="white" borderRadius="lg" shadow="sm" overflowX="auto">
        <Table variant="simple" size="sm">
          <Thead>
            <Tr>
              <Th>Timestamp</Th>
              <Th>User ID</Th>
              <Th>Action</Th>
              <Th>Table</Th>
              <Th>Changes</Th>
            </Tr>
          </Thead>
          <Tbody>
            {logs.map((log) => (
              <Tr key={log.id}>
                <Td whiteSpace="nowrap">{new Date(log.timestamp).toLocaleString()}</Td>
                <Td>{log.user_id}</Td>
                <Td fontWeight="bold" color={log.action === 'Create' ? 'green.500' : log.action === 'Delete' ? 'red.500' : 'blue.500'}>
                  {log.action}
                </Td>
                <Td>{log.table_name}</Td>
                <Td maxW="300px" isTruncated>
                  {log.changes ? <Code fontSize="xs">{log.changes}</Code> : '-'}
                </Td>
              </Tr>
            ))}
            {logs.length === 0 && (
              <Tr>
                <Td colSpan={5} textAlign="center" py={4}>No audit logs found.</Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </Box>
    </Box>
  )
}

export default AuditLogsList
