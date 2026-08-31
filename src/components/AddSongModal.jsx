import { useState, memo } from 'react';
import {
    Dialog, DialogTitle, DialogContent, Typography, CircularProgress, Box, IconButton,
    Divider, Button, TextField, FormControl, InputLabel, Select, MenuItem,
    DialogActions, DialogContentText
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import dayjs from 'dayjs';
import { apiClient } from '../apiClient';

import { getLanguageDisplay, extractErrorMessage } from '../utils/songUtils';
import { LANGUAGE_OPTIONS } from '../utils/songConstants';
import { modalFieldStyle as fieldStyle, selectMenuProps as menuProps, lyricsFieldStyle } from '../styles/formStyles';
import AppToast from './common/AppToast';
import CategoryMultiSelect from './common/CategoryMultiSelect';
import PerformanceSpecsInputs from './common/PerformanceSpecsInputs';

const AddSongModal = memo(function AddSongModal({ open, onClose, onSongAdded }) {
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState({ open: false, message: '', severity: 'error' });
    const [confirmOpen, setConfirmOpen] = useState(false);

    const [saveMode, setSaveMode] = useState('single');

    // Initial empty state (pre-fills dateAddedToCatalog with today's date)
    const initialFormData = {
        title: '',
        category: '',
        language: '',
        tempo: '',
        transpose: '',
        style: '',
        multipad: '',
        dateLastSung: '',
        dateAddedToCatalog: dayjs().format('YYYY-MM-DD'),
        lyrics: ''
    };

    const [formData, setFormData] = useState(initialFormData);

    const isFormValid = Boolean(formData.title?.trim() && formData.language && formData.category);

    const handleCloseToast = (event, reason) => {
        if (reason === 'clickaway') return;
        setToast(prev => ({ ...prev, open: false }));
    };

    const handleFieldChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleCloseModal = () => {
        setFormData(initialFormData); // reset on close
        onClose();
    };

    // Validate and open confirm modal
    const handlePreSubmit = (mode = 'single') => {
        if (!formData.title.trim() || !formData.language || !formData.category) {
            setToast({
                open: true,
                message: "Title, Language and Category are mandatory.",
                severity: 'error'
            });
            return;
        }
        setSaveMode(mode);
        setConfirmOpen(true);
    };

    // Save New Song via API
    const handleSave = () => {
        setConfirmOpen(false);
        setSaving(true);

        apiClient.post('/songs', formData)
            .then(response => {
                const newSong = response.data?.song || formData;
                const successMessage = response.data?.message;

                if (onSongAdded) {
                    onSongAdded(newSong);
                }
                setToast({
                    open: true,
                    message: successMessage || "Song added successfully!",
                    severity: 'success'
                });

                setSaving(false);
                setFormData(initialFormData);
                
                if (saveMode === 'single') {
                    onClose();
                }
                // If 'continuous', the modal stays open and form is now cleared.
            })
            .catch(error => {
                console.error("Failed to add song:", error);
                const errorMessage = extractErrorMessage(error, "Failed to add song.");

                setToast({
                    open: true,
                    message: errorMessage,
                    severity: 'error'
                });
                setSaving(false);
            });
    };

    return (
        <>
            <Dialog
                open={open}
                onClose={handleCloseModal}
                maxWidth="md"
                fullWidth
                disableRestoreFocus
                transitionDuration={{ enter: 120, exit: 100 }}
                PaperProps={{
                    sx: {
                        borderRadius: 4,
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                        backgroundColor: '#1e293b',
                        color: '#f8fafc',
                        border: '1px solid #334155',
                        overflow: 'hidden'
                    }
                }}
            >
                {/* Header Area */}
                <DialogTitle sx={{ m: 0, px: 3, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0f172a' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, mr: 1, flexGrow: 1 }}>
                        <TextField
                            label="Song Title"
                            value={formData.title}
                            onChange={e => handleFieldChange('title', e.target.value)}
                            fullWidth
                            size="small"
                            required
                            sx={fieldStyle}
                        />
                    </Box>
                    <IconButton onClick={handleCloseModal} sx={{ color: '#ebf2fcff', '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)' }, flexShrink: 0 }}>
                        <CloseRoundedIcon />
                    </IconButton>
                </DialogTitle>

                <Divider sx={{ borderColor: '#334155' }} />

                <DialogContent
                    sx={{
                        p: 3,
                        backgroundColor: '#1e293b',
                        '&::-webkit-scrollbar': { width: '8px', height: '8px' },
                        '&::-webkit-scrollbar-track': { backgroundColor: 'rgba(15, 23, 42, 0.75)' },
                        '&::-webkit-scrollbar-thumb': { backgroundColor: '#334155', borderRadius: '4px' },
                        '&::-webkit-scrollbar-thumb:hover': { backgroundColor: '#475569' }
                    }}
                >
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        {/* Tier 1: Language & Category Dropdowns */}
                        <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5, width: '100%', alignItems: 'stretch' }}>
                            <FormControl size="small" required sx={{ ...fieldStyle, flex: 1, minWidth: 0 }}>
                                <InputLabel id="language-select-label">Language</InputLabel>
                                <Select
                                    labelId="language-select-label"
                                    value={formData.language}
                                    label="Language *"
                                    onChange={e => handleFieldChange('language', e.target.value)}
                                    MenuProps={menuProps}
                                >
                                    {LANGUAGE_OPTIONS.map(opt => (
                                        <MenuItem key={opt.value} value={opt.value}>
                                            {opt.label} ({opt.value})
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <CategoryMultiSelect
                                value={formData.category}
                                onChange={val => handleFieldChange('category', val)}
                                required
                            />
                        </Box>

                        {/* Tier 2: Performance Spec Inputs Card (2 Balanced Rows) */}
                        <PerformanceSpecsInputs
                            formData={formData}
                            onChange={handleFieldChange}
                        />

                        {/* Lyrics Field */}
                        <Box sx={{ mb: 2.5 }}>
                            <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1.25 }}>
                                Song Lyrics
                            </Typography>
                            <TextField
                                fullWidth
                                multiline
                                rows={8}
                                placeholder="Paste or type song lyrics here..."
                                value={formData.lyrics}
                                onChange={e => handleFieldChange('lyrics', e.target.value)}
                                sx={lyricsFieldStyle}
                            />
                        </Box>

                        {/* Form Action Buttons */}
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
                            <Button
                                variant="outlined"
                                disabled={saving}
                                onClick={handleCloseModal}
                                startIcon={<CancelRoundedIcon />}
                                sx={{
                                    borderRadius: 2.5,
                                    px: 2.5,
                                    fontWeight: 700,
                                    textTransform: 'none',
                                    borderColor: '#475569',
                                    color: '#94a3b8',
                                    '&:hover': {
                                        borderColor: '#64748b',
                                        color: '#f8fafc',
                                        backgroundColor: 'rgba(255, 255, 255, 0.05)'
                                    }
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                disabled={!isFormValid || saving}
                                onClick={() => handlePreSubmit('continuous')}
                                startIcon={saving && saveMode === 'continuous' ? <CircularProgress size={18} color="inherit" /> : <SaveRoundedIcon />}
                                sx={{
                                    borderRadius: 2.5,
                                    px: 2.5,
                                    fontWeight: 700,
                                    textTransform: 'none',
                                    backgroundColor: '#475569',
                                    color: '#ffffff',
                                    transition: 'all 0.15s ease-in-out !important',
                                    '&:hover': {
                                        backgroundColor: '#334155'
                                    },
                                    '&.Mui-disabled': {
                                        backgroundColor: '#334155 !important',
                                        color: '#64748b !important',
                                        transition: 'all 0.15s ease-in-out !important'
                                    }
                                }}
                            >
                                Save & Add Another
                            </Button>
                            <Button
                                variant="contained"
                                disabled={!isFormValid || saving}
                                onClick={() => handlePreSubmit('single')}
                                startIcon={saving && saveMode === 'single' ? <CircularProgress size={18} color="inherit" /> : <SaveRoundedIcon />}
                                sx={{
                                    borderRadius: 2.5,
                                    px: 3,
                                    fontWeight: 700,
                                    textTransform: 'none',
                                    backgroundColor: '#2563eb',
                                    color: '#ffffff',
                                    transition: 'all 0.15s ease-in-out !important',
                                    '&:hover': {
                                        backgroundColor: '#1d4ed8'
                                    },
                                    '&.Mui-disabled': {
                                        backgroundColor: '#334155 !important',
                                        color: '#64748b !important',
                                        transition: 'all 0.15s ease-in-out !important'
                                    }
                                }}
                            >
                                Add Song
                            </Button>
                        </Box>
                    </Box>
                </DialogContent>
            </Dialog>

            {/* Confirmation Dialog */}
            <Dialog
                open={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                PaperProps={{
                    sx: {
                        backgroundColor: '#1e293b !important',
                        color: '#f8fafc !important',
                        border: '1px solid #334155',
                        borderRadius: 3,
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
                    }
                }}
            >
                <DialogTitle sx={{ fontWeight: 800, color: '#f8fafc', backgroundColor: '#1e293b', pt: 3, px: 3 }}>
                    Confirm Add Song
                </DialogTitle>
                <DialogContent sx={{ backgroundColor: '#1e293b', px: 3, py: 1 }}>
                    <DialogContentText sx={{ color: '#94a3b8 !important', fontSize: '0.95rem' }}>
                        Are you sure you want to add the song <strong style={{ color: '#f8fafc' }}>"{formData.title}"</strong>?
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3, pt: 1, backgroundColor: '#1e293b' }}>
                    <Button
                        onClick={() => setConfirmOpen(false)}
                        sx={{
                            color: '#94a3b8',
                            fontWeight: 700,
                            borderRadius: 2,
                            px: 2.5,
                            '&:hover': { color: '#f8fafc', backgroundColor: 'rgba(255, 255, 255, 0.05)' }
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        variant="contained"
                        sx={{
                            backgroundColor: '#2563eb',
                            color: '#ffffff',
                            fontWeight: 700,
                            borderRadius: 2,
                            px: 3,
                            boxShadow: '0 4px 14px 0 rgba(37, 99, 235, 0.39)',
                            '&:hover': { backgroundColor: '#1d4ed8' }
                        }}
                        autoFocus
                    >
                        Confirm
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Elevated Toast Notification */}
            <AppToast
                open={toast.open}
                message={toast.message}
                severity={toast.severity}
                onClose={handleCloseToast}
                autoHideDuration={5000}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            />
        </>
    );
});

export default AddSongModal;
