import { Box, Flex, Heading, Button, useColorMode } from '@chakra-ui/react'
import { MdDarkMode, MdLightMode } from 'react-icons/md'

function Navbar() {
  const { colorMode, toggleColorMode } = useColorMode()

  return (
    <Box bg="brand.600" color="white" px={6} py={4} boxShadow="md">
      <Flex justify="space-between" align="center">
        <Heading size="lg">🚢 PLC Shipping DB</Heading>
        <Button
          onClick={toggleColorMode}
          variant="ghost"
          color="white"
          _hover={{ bg: 'brand.700' }}
        >
          {colorMode === 'light' ? <MdDarkMode /> : <MdLightMode />}
        </Button>
      </Flex>
    </Box>
  )
}

export default Navbar
