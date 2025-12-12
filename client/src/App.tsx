import { QueryClient, QueryClientProvider } from 'react-query'
import viVN from 'antd/locale/vi_VN';
import { ConfigProvider, Spin, theme } from 'antd';
import { THEME_CONFIG } from '@config';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Suspense } from 'react';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import UserLayout from './components/Layout/UserLayout';
import { RegisterPage } from './routes';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 5 * 60 * 1000,
        },
    },
});
const PageLoader = () => (
    <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px'
    }}>
        <Spin size="large" />
    </div>
);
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
                    <BrowserRouter>
                        <Suspense fallback={<PageLoader />}>
                            <Routes>
                                <Route path="/" element={<UserLayout />}>
                                    <Route index element={<HomePage />} />
                                    <Route path="/login" element={<LoginPage />} />
                                    <Route path="register" element={<RegisterPage />} />
                                </Route>
                            </Routes>
                        </Suspense>
                    </BrowserRouter>
                </ConfigProvider>
            </QueryClientProvider>
        </div>
    )
}

export default App
