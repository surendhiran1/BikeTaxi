import React, { useState } from 'react';
import { Container, Typography, TextField, Button, Box, Alert, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import './Login.css';

function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await authAPI.login(form);
      const user = response.data;
      // Include isAvailable in user object for drivers
      if (user.role === 'DRIVER' && user.isAvailable !== undefined) {
        user.isAvailable = user.isAvailable;
      }
      onLogin(user);
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else if (user.role === 'DRIVER') {
        navigate('/driver');
      } else {
        navigate('/user');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <Box className="login-page">
      <div className="floating-bike">🏍️</div>
      <div className="floating-lock">🔒</div>
      <div className="floating-shield">🛡️</div>
      <Paper className="auth-card">
        <Typography variant="h4" className="auth-title">
          Login
        </Typography>
        {error && <Alert severity="error" className="login-alert">{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit} className="login-form" sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
            sx={{ mb: 2 }}
          />
          <Button type="submit" variant="contained" fullWidth className="login-button">
            Login
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default Login;
