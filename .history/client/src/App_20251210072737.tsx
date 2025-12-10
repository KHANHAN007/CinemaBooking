import { QueryClient, QueryClientProvider } from 'react-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, 
    },
  },
});
function App() {
  return (
    <div>
      <QueryClientProvider client={queryClient}>
    </div>
  )
}

export default App
