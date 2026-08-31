import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  InputBase,
  Button,
  CircularProgress,
  IconButton
} from '@mui/material';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { apiClient } from '../apiClient';
import { extractErrorMessage } from '../utils/songUtils';
import AppToast from '../components/common/AppToast';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toast, setToast] = useState({ open: false, message: '', severity: 'error' });
  const navigate = useNavigate();
  const location = useLocation();

  // Listen for redirect toast messages (e.g. "Please enter password first")
  useEffect(() => {
    if (location.state?.toastMessage) {
      setToast({
        open: true,
        message: location.state.toastMessage,
        severity: location.state.toastSeverity || 'info'
      });
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setToast(prev => ({ ...prev, open: false }));
  };

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    const trimmed = password.trim();
    if (!trimmed) {
      setErrorMsg('Please enter the password.');
      setToast({ open: true, message: 'Please enter the password.', severity: 'error' });
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      // Send login request with password in header
      const res = await apiClient.post('/login', {}, {
        headers: {
          'X-API-KEY': trimmed
        }
      });

      // Save valid password to localStorage so apiClient interceptor picks it up
      localStorage.setItem('choir_app_password', trimmed);

      // Pass success message to HomePage via router state
      const successMessage = res.data?.message || 'Authentication successful!';
      navigate('/', {
        state: {
          toastMessage: successMessage,
          toastSeverity: 'success'
        }
      });
    } catch (err) {
      console.error('Login failed:', err);
      const message = extractErrorMessage(err, 'Unauthorized: Invalid or missing password. Please try again...');
      setErrorMsg(message);
      setToast({ open: true, message, severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
        background: 'linear-gradient(135deg, #0b132b 0%, #0f172a 50%, #1c2541 100%)'
      }}
    >
      <Paper
        elevation={0}
        component="form"
        onSubmit={handleLogin}
        sx={{
          maxWidth: 420,
          width: '100%',
          p: { xs: 3.5, sm: 4.5 },
          borderRadius: 4,
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 35px rgba(37, 99, 235, 0.12)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center'
        }}
      >
        {/* App Icon */}
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '16px',
            backgroundColor: 'rgba(37, 99, 235, 0.15)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2.5,
            color: '#60a5fa'
          }}
        >
          <MusicNoteRoundedIcon sx={{ fontSize: 30 }} />
        </Box>

        {/* Header */}
        <Typography variant="h5" sx={{ fontWeight: 800, color: '#f8fafc', mb: 0.75, letterSpacing: '-0.02em' }}>
          Church Song Tracker
        </Typography>
        <Typography variant="body2" sx={{ color: '#94a3b8', mb: 3.5 }}>
          Enter the access password to open the catalog
        </Typography>

        {/* Password Input Container */}
        <Box
          sx={{
            width: '100%',
            height: 48,
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#0f172a',
            borderRadius: 2.5,
            border: '1px solid #334155',
            px: 1.5,
            mb: 2.5,
            boxSizing: 'border-box',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              borderColor: '#475569'
            },
            '&:focus-within': {
              borderColor: '#3b82f6',
              borderWidth: '2px',
              px: 'calc(1.5rem - 1px)',
              boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.25)'
            }
          }}
        >
          <LockRoundedIcon sx={{ color: '#60a5fa', fontSize: 20, mr: 1.25, flexShrink: 0 }} />
          <InputBase
            fullWidth
            autoFocus
            type={showPassword ? 'text' : 'password'}
            placeholder="Access Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            sx={{
              color: '#f8fafc',
              fontSize: '0.95rem',
              fontWeight: 600,
              textAlign: 'left',
              '& input': {
                color: '#f8fafc !important',
                WebkitTextFillColor: '#f8fafc !important',
                textAlign: 'left !important',
                p: 0,
                height: '100%'
              },
              '& input::placeholder': {
                color: '#94a3b8',
                opacity: 1,
                fontWeight: 500
              }
            }}
          />
          <IconButton
            onClick={() => setShowPassword(prev => !prev)}
            size="small"
            disabled={loading}
            aria-label={showPassword ? "Hide password" : "Show password"}
            sx={{
              color: '#94a3b8',
              p: 0.75,
              ml: 0.75,
              flexShrink: 0,
              '&:hover': { color: '#ffffff', backgroundColor: 'rgba(255, 255, 255, 0.1)' }
            }}
          >
            {showPassword ? (
              <VisibilityOffRoundedIcon sx={{ fontSize: 20, color: '#f8fafc' }} />
            ) : (
              <VisibilityRoundedIcon sx={{ fontSize: 20, color: '#94a3b8' }} />
            )}
          </IconButton>
        </Box>

        {/* Submit Button */}
        <Button
          fullWidth
          type="submit"
          variant="contained"
          disabled={loading || !password.trim()}
          endIcon={loading ? <CircularProgress size={18} color="inherit" /> : <ArrowForwardRoundedIcon />}
          sx={{
            height: 48,
            borderRadius: 2.5,
            fontWeight: 700,
            fontSize: '0.95rem',
            textTransform: 'none',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            boxShadow: '0 8px 24px -4px rgba(37, 99, 235, 0.4)',
            transition: 'all 0.15s ease-in-out',
            '&:hover': {
              backgroundColor: '#1d4ed8',
              boxShadow: '0 12px 28px -4px rgba(37, 99, 235, 0.5)'
            },
            '&.Mui-disabled': {
              backgroundColor: '#334155 !important',
              color: '#64748b !important'
            }
          }}
        >
          {loading ? 'Authenticating...' : 'Enter Catalog'}
        </Button>
      </Paper>

      {/* Elevated Toast Notification */}
      <AppToast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Box>
  );
}
