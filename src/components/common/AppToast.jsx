import React from 'react';
import { Snackbar, Alert } from '@mui/material';

/**
 * Reusable dark-slate themed Toast / Snackbar notification component.
 */
export default function AppToast({
  open,
  message,
  severity = 'info',
  onClose,
  autoHideDuration = 4000,
  anchorOrigin = { vertical: 'top', horizontal: 'center' }
}) {
  const getBorderColor = () => {
    switch (severity) {
      case 'error': return '#ef4444';
      case 'success': return '#22c55e';
      case 'warning': return '#f59e0b';
      case 'info':
      default:
        return '#3b82f6';
    }
  };

  const getBgColor = () => {
    switch (severity) {
      case 'error': return '#7f1d1d';
      case 'success': return '#14532d';
      case 'warning': return '#78350f';
      case 'info':
      default:
        return '#1e3a8a';
    }
  };

  return (
    <Snackbar
      open={Boolean(open)}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={anchorOrigin}
      sx={{ top: '24px !important', zIndex: 99999 }}
    >
      <Alert
        onClose={onClose}
        severity={severity}
        sx={{
          display: 'flex',
          alignItems: 'center',
          py: 0.75,
          px: 2,
          backgroundColor: getBgColor(),
          color: '#ffffff',
          fontWeight: 600,
          borderRadius: '50px',
          border: '1px solid',
          borderColor: getBorderColor(),
          boxShadow: '0 12px 30px -5px rgba(0, 0, 0, 0.65)',
          '& .MuiAlert-icon': {
            color: '#ffffff',
            py: 0,
            mr: 1.25,
            display: 'flex',
            alignItems: 'center'
          },
          '& .MuiAlert-message': {
            py: 0,
            fontSize: '0.9rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center'
          },
          '& .MuiAlert-action': {
            py: 0,
            pl: 1.5,
            pr: 0.5,
            mr: 0,
            display: 'flex',
            alignItems: 'center',
            alignSelf: 'center'
          }
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
}
