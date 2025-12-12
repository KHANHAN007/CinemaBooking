import { useAuthStore } from '@/store/authStore';
import { Form } from 'antd';
import React from 'react'
import { useNavigate } from 'react-router-dom';

function RegisterPage() {
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [loading, setLoading] = React.useState(false);
    const { setAuth, isAuthenticated, user } = useAuthStore();
    
    user
  return (
    <div>
      
    </div>
  )
}

export default RegisterPage
