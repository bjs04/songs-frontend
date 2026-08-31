/**
 * Centralized MUI styling objects for forms, modals, DatePickers, and dropdown selects.
 * Ensures strict design consistency and eliminates hundreds of lines of duplicate CSS-in-JS.
 */

export const modalFieldStyle = {
  backgroundColor: '#0f172a',
  borderRadius: '8px',
  height: '42px',
  '& .MuiOutlinedInput-root': {
    borderRadius: '8px',
    backgroundColor: '#0f172a',
    color: '#f8fafc !important',
    height: '42px',
    boxSizing: 'border-box',
    '& fieldset': {
      borderColor: '#334155 !important',
      borderWidth: '1px !important'
    },
    '&:hover fieldset': {
      borderColor: '#475569 !important'
    },
    '&.Mui-focused fieldset': {
      borderColor: '#3b82f6 !important'
    }
  },
  '& .MuiOutlinedInput-notchedOutline, & fieldset': {
    borderColor: '#334155 !important',
    borderWidth: '1px !important'
  },
  '&:hover .MuiOutlinedInput-notchedOutline, &:hover fieldset': {
    borderColor: '#475569 !important'
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline, &.Mui-focused fieldset': {
    borderColor: '#3b82f6 !important'
  },
  '& .MuiInputLabel-root': {
    fontSize: '0.8125rem',
    color: '#94a3b8',
    transform: 'translate(14px, 10px) scale(1)'
  },
  '& .MuiInputLabel-root.MuiInputLabel-shrink': {
    transform: 'translate(14px, -9px) scale(0.75)'
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: '#3b82f6'
  },
  '& .MuiInputBase-input': {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#f8fafc !important',
    WebkitTextFillColor: '#f8fafc !important',
    height: '42px',
    boxSizing: 'border-box',
    padding: '0 14px'
  },
  '& .MuiDateSection-root, & .MuiDateSection-item, & .MuiPickersSectionList-root': {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#f8fafc !important',
    WebkitTextFillColor: '#f8fafc !important'
  },
  '& .MuiDateSection-placeholder, & .MuiPickersSectionList-section': {
    color: '#94a3b8 !important',
    WebkitTextFillColor: '#94a3b8 !important',
    opacity: '1 !important'
  },
  '& .MuiSelect-select': {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#f8fafc !important',
    WebkitTextFillColor: '#f8fafc !important',
    display: 'flex',
    alignItems: 'center',
    height: '42px !important',
    boxSizing: 'border-box',
    paddingTop: '0 !important',
    paddingBottom: '0 !important'
  },
  '& .MuiSelect-icon, & .MuiIconButton-root, & .MuiSvgIcon-root': {
    color: '#94a3b8'
  }
};

export const selectMenuProps = {
  PaperProps: {
    sx: {
      backgroundColor: '#0f172a !important',
      color: '#f8fafc !important',
      border: '1px solid #334155 !important',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.7) !important',
      maxHeight: 280,
      '& .MuiMenuItem-root': {
        fontSize: '0.78125rem !important',
        fontWeight: '500 !important',
        py: '4px !important',
        px: '10px !important',
        color: '#f8fafc !important',
        '&:hover': {
          backgroundColor: '#1e293b !important'
        },
        '&.Mui-selected': {
          backgroundColor: '#1e3a8a !important',
          color: '#ffffff !important',
          '&:hover': {
            backgroundColor: '#1d4ed8 !important'
          }
        }
      }
    }
  },
  slotProps: {
    paper: {
      sx: {
        backgroundColor: '#0f172a !important',
        color: '#f8fafc !important',
        border: '1px solid #334155 !important',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.7) !important',
        maxHeight: 280,
        '& .MuiMenuItem-root': {
          fontSize: '0.78125rem !important',
          fontWeight: '500 !important',
          py: '4px !important',
          px: '10px !important',
          color: '#f8fafc !important',
          '&:hover': {
            backgroundColor: '#1e293b !important'
          },
          '&.Mui-selected': {
            backgroundColor: '#1e3a8a !important',
            color: '#ffffff !important',
            '&:hover': {
              backgroundColor: '#1d4ed8 !important'
            }
          }
        }
      }
    }
  }
};

export const datePickerSlotProps = {
  actionBar: {
    actions: ['clear', 'today'],
    sx: {
      backgroundColor: '#0f172a !important',
      borderTop: '1px solid #334155 !important',
      '& .MuiButton-root': {
        color: '#38bdf8 !important',
        fontWeight: '700 !important',
        fontSize: '0.78125rem !important',
        textTransform: 'none !important',
        '&:hover': {
          backgroundColor: 'rgba(56, 189, 248, 0.1) !important'
        }
      }
    }
  },
  day: {
    sx: {
      color: '#f8fafc !important',
      fontWeight: '600 !important',
      '&:not(.Mui-selected)': {
        color: '#f8fafc !important'
      },
      '&:hover': {
        backgroundColor: '#1e293b !important'
      },
      '&.Mui-selected': {
        backgroundColor: '#2563eb !important',
        color: '#ffffff !important',
        fontWeight: '700 !important',
        '&:hover': {
          backgroundColor: '#1d4ed8 !important'
        }
      },
      '&.MuiPickersDay-today': {
        borderColor: '#3b82f6 !important'
      }
    }
  },
  popper: {
    sx: {
      '& .MuiPaper-root': {
        backgroundColor: '#0f172a !important',
        color: '#f8fafc !important',
        border: '1px solid #334155 !important',
        borderRadius: '12px !important',
        boxShadow: '0 20px 35px -5px rgba(0, 0, 0, 0.6) !important'
      },
      '& .MuiDayCalendar-weekDayLabel': {
        color: '#94a3b8 !important',
        fontWeight: '700 !important'
      },
      '& .MuiPickersCalendarHeader-label': {
        color: '#f8fafc !important',
        fontWeight: '800 !important'
      },
      '& .MuiPickersArrowSwitcher-button, & .MuiPickersCalendarHeader-switchViewButton': {
        color: '#94a3b8 !important'
      }
    }
  }
};

export const lyricsFieldStyle = {
  backgroundColor: '#0f172a',
  borderRadius: 2,
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    overflow: 'hidden'
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: '#334155'
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: '#475569'
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#3b82f6'
  },
  '& .MuiInputBase-input': {
    fontFamily: "'Plus Jakarta Sans', Georgia, serif",
    lineHeight: 1.8,
    fontSize: '1.025rem',
    color: '#e2e8f0',
    paddingRight: '12px',
    '&::-webkit-scrollbar': { width: '6px', height: '6px' },
    '&::-webkit-scrollbar-track': { backgroundColor: 'transparent', margin: '8px 0' },
    '&::-webkit-scrollbar-thumb': { backgroundColor: '#334155', borderRadius: '6px' },
    '&::-webkit-scrollbar-thumb:hover': { backgroundColor: '#475569' }
  }
};
