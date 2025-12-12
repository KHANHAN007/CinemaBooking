import { ROUTES } from '@/config';
import { authApi } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { RegisterFormValues } from '@/types';
import { Form, message } from 'antd';
import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom';

function RegisterPage() {
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [loading, setLoading] = React.useState(false);
    const { setAuth, isAuthenticated, user } = useAuthStore();

    useEffect(() => {
        if (isAuthenticated()) {
            if (user?.role === 'admin') {
                navigate('/admin/dashboard', { replace: true });
            } else {
                navigate('/', { replace: true });
            }
        }
    }, [isAuthenticated, user, navigate]);

    const handleRegister = async (values: RegisterFormValues) => {
        try {
            setLoading(true);
            const response = await authApi.register({
                email: values.email,
                password: values.password,
                fullName: values.fullName,
                phone: values.phone,
                dateOfBirth: values.dateOfBirth.format('YYYY-MM-DD'),
                gender: values.gender,
                role: 'user',
                membershipLevel: 'bronze',
                points: 0,
                status: 'active',
            });

            const { user, token } = response.data;
            setAuth(user, token);
            message.success('Đăng ký thành công! Chào mừng bạn đến với NCC Cinema');
            navigate(ROUTES.HOME);
        } catch (error: any) {
            console.error('Register error:', error);
            message.error(error.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };
    return (
        <div>

        </div>
    )
}

export default RegisterPage
