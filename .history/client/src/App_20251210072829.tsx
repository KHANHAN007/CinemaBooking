import { QueryClient, QueryClientProvider } from 'react-query'
import viVN from 'antd/locale/vi_VN';
import { ConfigProvider } from 'antd';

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
              <ConfigProvider locale={viVN}>
                  {/* Your app components go here */}
              </ConfigProvider>
              </QueryClientProvider>
    </div>
  )
}

export default App
