import { QueryClient, QueryClientProvider } from 'react-query'
import viVN from 'antd/locale/vi_VN';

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
              
              </QueryClientProvider>
    </div>
  )
}

export default App
