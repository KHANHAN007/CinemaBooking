import { QueryClient, QueryClientProvider } from 'react-query'
import viVN from 'antd/locale/vi_VN';
import { ConfigProvider, theme } from 'antd';
import { THEME_CONFIG } from '@config';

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
                <ConfigProvider
                    locale={viVN}
                    theme={{
                        algorithm: theme.darkAlgorithm,
                        token: {
                            colorPrimary: THEME_CONFIG.PRIMARY_COLOR,
                            colorSuccess: THEME_CONFIG.SUCCESS_COLOR,
                            colorWarning: THEME_CONFIG.WARNING_COLOR,
                            colorError: THEME_CONFIG.ERROR_COLOR,
                            colorInfo: THEME_CONFIG.INFO_COLOR,
                            borderRadius: 8,
                            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                        },
                    }}>
                
                </ConfigProvider>
            </QueryClientProvider>
        </div>
    )
}

export default App
