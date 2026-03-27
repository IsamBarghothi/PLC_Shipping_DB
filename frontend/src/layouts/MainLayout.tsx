import { Box, Flex } from '@chakra-ui/react'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

interface MainLayoutProps {
  children: React.ReactNode
}

function MainLayout({ children }: MainLayoutProps) {
  return (
    <Flex h="100vh" flexDirection="column">
      <Navbar />
      <Flex flex={1} overflow="hidden">
        <Sidebar />
        <Box flex={1} overflowY="auto" bg="gray.50" p={6}>
          {children}
        </Box>
      </Flex>
    </Flex>
  )
}

export default MainLayout
