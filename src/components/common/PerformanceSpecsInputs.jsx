import React from 'react';
import { Paper, Box, TextField } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { parseDateToDayjs } from '../../utils/songUtils';
import { modalFieldStyle, datePickerSlotProps } from '../../styles/formStyles';

/**
 * Reusable 2-row Performance Specs Form Component (Tempo, Transpose, Style, Dates).
 */
export default function PerformanceSpecsInputs({ formData, onChange, disabled = false }) {
  const handleFieldChange = (field, value) => {
    if (onChange) {
      onChange(field, value);
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        mb: 3,
        backgroundColor: '#0f172a',
        borderRadius: 3,
        border: '1px solid #334155',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.75
      }}
    >
      {/* Row 1: Tempo, Transpose, Style, Multipad (4 equal-width columns) */}
      <Box sx={{ display: 'flex', gap: 1.5, width: '100%' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <TextField
            label="Tempo (BPM)"
            size="small"
            fullWidth
            disabled={disabled}
            value={formData.tempo || ''}
            onChange={e => handleFieldChange('tempo', e.target.value)}
            sx={modalFieldStyle}
          />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <TextField
            label="Transpose"
            size="small"
            fullWidth
            disabled={disabled}
            value={formData.transpose || ''}
            onChange={e => handleFieldChange('transpose', e.target.value)}
            sx={modalFieldStyle}
          />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <TextField
            label="Style"
            size="small"
            fullWidth
            disabled={disabled}
            value={formData.style || ''}
            onChange={e => handleFieldChange('style', e.target.value)}
            sx={modalFieldStyle}
          />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <TextField
            label="Multipad"
            size="small"
            fullWidth
            disabled={disabled}
            value={formData.multipad || ''}
            onChange={e => handleFieldChange('multipad', e.target.value)}
            sx={modalFieldStyle}
          />
        </Box>
      </Box>

      {/* Row 2: Last Sung Date & Added to Catalog (2 equal-width columns) */}
      <Box sx={{ display: 'flex', gap: 1.5, width: '100%' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <DatePicker
            label="Last Sung Date"
            format="DD/MM/YYYY"
            disabled={disabled}
            value={parseDateToDayjs(formData.dateLastSung)}
            onChange={(newValue) => {
              const formattedStr = newValue && newValue.isValid() ? newValue.format('YYYY-MM-DD') : '';
              handleFieldChange('dateLastSung', formattedStr);
            }}
            sx={{ ...modalFieldStyle, width: '100%' }}
            slotProps={{
              ...datePickerSlotProps,
              textField: {
                size: 'small',
                fullWidth: true,
                sx: { ...modalFieldStyle, width: '100%' }
              }
            }}
          />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <DatePicker
            label="Added to Catalog"
            format="DD/MM/YYYY"
            disabled={disabled}
            value={parseDateToDayjs(formData.dateAddedToCatalog)}
            onChange={(newValue) => {
              const formattedStr = newValue && newValue.isValid() ? newValue.format('YYYY-MM-DD') : '';
              handleFieldChange('dateAddedToCatalog', formattedStr);
            }}
            sx={{ ...modalFieldStyle, width: '100%' }}
            slotProps={{
              ...datePickerSlotProps,
              textField: {
                size: 'small',
                fullWidth: true,
                sx: { ...modalFieldStyle, width: '100%' }
              }
            }}
          />
        </Box>
      </Box>
    </Paper>
  );
}
