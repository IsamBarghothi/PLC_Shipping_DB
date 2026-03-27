import { extendTheme } from '@chakra-ui/react'

const theme = extendTheme({
  colors: {
    brand: {
      50: '#f0f7ff',
      100: '#e0efff',
      200: '#bae6ff',
      300: '#7cd5ff',
      400: '#36c5f0',
      500: '#0b9bda',
      600: '#0078b4',
      700: '#005b92',
      800: '#004472',
      900: '#003d66',
    },
  },
  fonts: {
    body: 'system-ui, sans-serif',
    heading: 'system-ui, sans-serif',
  },
  styles: {
    global: {
      body: {
        bg: 'gray.50',
        color: 'gray.800',
      },
    },
  },
  components: {
    Button: {
      defaultProps: {
        colorScheme: 'brand',
      },
    },
  },
})

export default theme
