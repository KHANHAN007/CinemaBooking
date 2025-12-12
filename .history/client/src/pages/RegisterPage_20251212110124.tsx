import { useAuthStore } from '@/store/authStore';
import { RegisterFormValues } from '@/types';
import { Form } from 'antd';
import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom';

function RegisterPage() {
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [loading, setLoading] = React.useState(false);
    const { setAuth, isAuthenticated, user } = useAuthStore();
    
    useEffect(() => {
        if (isAuthenticated()) {
            if(user?.role === 'admin') {
                navigate('/admin/dashboard', { replace: true });
            } else {
                navigate('/', { replace: true });
            }
        }
    }, [isAuthenticated, user, navigate]);

    const handleRegister = async (values: RegisterFormValues) => {
    }
  return (
    <div>
      
    </div>
  )
}

export default RegisterPage
