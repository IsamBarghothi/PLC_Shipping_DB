import { Box, VStack, Button, Icon } from '@chakra-ui/react'
import { Link as RouterLink } from 'react-router-dom'
import { MdDashboard, MdBusiness, MdPeople, MdEvent, MdAdminPanelSettings, MdListAlt } from 'react-icons/md'

function Sidebar() {
  const menuItems = [
    { icon: MdDashboard, label: 'Dashboard', path: '/' },
    { icon: MdBusiness, label: 'Companies', path: '/companies' },
    { icon: MdPeople, label: 'Individuals', path: '/individuals' },
    { icon: MdEvent, label: 'Meetings', path: '/meetings' },
    { icon: MdAdminPanelSettings, label: 'Users', path: '/users' },
    { icon: MdListAlt, label: 'Audit Logs', path: '/audit-logs' },
  ]

  return (
    <Box w="250px" bg="gray.100" p={4} boxShadow="md" overflowY="auto">
      <VStack spacing={2} align="stretch">
        {menuItems.map((item) => (
          <RouterLink key={item.path} to={item.path}>
            <Button
              w="100%"
              justifyContent="flex-start"
              variant="ghost"
              colorScheme="brand"
              leftIcon={<Icon as={item.icon} />}
            >
              {item.label}
            </Button>
          </RouterLink>
        ))}
      </VStack>
    </Box>
  )
}

export default Sidebar
