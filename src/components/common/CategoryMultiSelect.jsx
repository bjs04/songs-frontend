import React from 'react';
import { FormControl, InputLabel, Select, MenuItem, Checkbox, ListItemText, Box, OutlinedInput } from '@mui/material';
import { CATEGORY_OPTIONS } from '../../utils/songConstants';
import { modalFieldStyle, selectMenuProps } from '../../styles/formStyles';

/**
 * Reusable Category Multi-Select dropdown with chip previews and checkbox menu items.
 */
export default function CategoryMultiSelect({ value = '', onChange, disabled = false, label = 'Category', required = false, sx = {} }) {
  const selectedCategories = value
    ? value.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  const notchLabel = required ? `${label} *` : label;

  const handleChange = (e) => {
    const val = e.target.value;
    const strVal = typeof val === 'string' ? val : val.join(',');
    if (onChange) {
      onChange(strVal);
    }
  };

  return (
    <FormControl size="small" required={required} disabled={disabled} sx={{ ...modalFieldStyle, flex: 1, minWidth: 0, ...sx }}>
      <InputLabel id="category-multi-select-label" size="small">{label}</InputLabel>
      <Select
        labelId="category-multi-select-label"
        multiple
        size="small"
        value={selectedCategories}
        onChange={handleChange}
        label={notchLabel}
        renderValue={(selected) => (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {selected.map((val) => {
              const opt = CATEGORY_OPTIONS.find(o => o.value === val);
              const chipLabel = opt ? opt.label : val;
              return (
                <Box
                  key={val}
                  sx={{
                    backgroundColor: '#1e293b',
                    color: '#f8fafc',
                    px: 0.75,
                    py: 0.1,
                    borderRadius: 1,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    border: '1px solid #334155'
                  }}
                >
                  {chipLabel}
                </Box>
              );
            })}
          </Box>
        )}
        MenuProps={selectMenuProps}
      >
        {CATEGORY_OPTIONS.map(opt => {
          const isSelected = selectedCategories.includes(opt.value);
          return (
            <MenuItem key={opt.value} value={opt.value} sx={{ py: 0.5 }}>
              <Checkbox
                checked={isSelected}
                size="small"
                sx={{
                  color: '#64748b',
                  '&.Mui-checked': { color: '#3b82f6' },
                  p: 0.5,
                  mr: 1
                }}
              />
              <ListItemText
                primary={`${opt.label} (${opt.value})`}
                primaryTypographyProps={{ fontSize: '0.78125rem', color: '#f8fafc' }}
              />
            </MenuItem>
          );
        })}
      </Select>
    </FormControl>
  );
}
