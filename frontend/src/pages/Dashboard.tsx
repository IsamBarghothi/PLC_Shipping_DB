import { Box, Heading, SimpleGrid, Card, CardBody, Stat, StatLabel, StatNumber, Text } from '@chakra-ui/react'
import { useCompanies } from '../hooks/useCompanies'

function Dashboard() {
  const { companies, loading } = useCompanies()

  return (
    <Box>
      <Heading mb={6} size="xl">
        Dashboard
      </Heading>

      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mb={8}>
        <Card>
          <CardBody>
            <Stat>
              <StatLabel>Total Companies</StatLabel>
              <StatNumber fontSize="3xl" color="brand.600">
                {loading ? '...' : companies.length}
              </StatNumber>
            </Stat>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Stat>
              <StatLabel>Active Companies</StatLabel>
              <StatNumber fontSize="3xl" color="green.500">
                {loading ? '...' : companies.filter((c) => c.status === 'Active').length}
              </StatNumber>
            </Stat>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <Stat>
              <StatLabel>Inactive Companies</StatLabel>
              <StatNumber fontSize="3xl" color="red.500">
                {loading ? '...' : companies.filter((c) => c.status !== 'Active').length}
              </StatNumber>
            </Stat>
          </CardBody>
        </Card>
      </SimpleGrid>

      <Card>
        <CardBody>
          <Text fontSize="sm" color="gray.600">
            Welcome to the PLC Shipping Database. Navigate to Companies to get started.
          </Text>
        </CardBody>
      </Card>
    </Box>
  )
}

export default Dashboard
