import { useState, useEffect, useMemo, memo } from 'react';
import {
    Dialog, DialogTitle, DialogContent, Typography, CircularProgress, Box, IconButton,
    Divider, Paper, Chip, Button, TextField, FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import dayjs from 'dayjs';
import { apiClient } from '../apiClient';
import { getCategoryDisplay, getLanguageDisplay, getLanguageChipStyle, formatDateLastSung, extractErrorMessage } from '../utils/songUtils';
import { LANGUAGE_OPTIONS } from '../utils/songConstants';
import { modalFieldStyle as fieldStyle, selectMenuProps as menuProps, lyricsFieldStyle } from '../styles/formStyles';
import AppToast from './common/AppToast';
import CategoryMultiSelect from './common/CategoryMultiSelect';
import PerformanceSpecsInputs from './common/PerformanceSpecsInputs';

const SongModal = memo(function SongModal({ open, onClose, selectedSong, onSongUpdate }) {
    const [songDetails, setSongDetails] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState({ open: false, message: '', severity: 'error' });

    const handleCloseToast = (event, reason) => {
        if (reason === 'clickaway') return;
        setToast(prev => ({ ...prev, open: false }));
    };

    // Form state for editing
    const [formData, setFormData] = useState({
        songNumber: '',
        title: '',
        legacyOldBook: '',
        legacyFileNo: '',
        alternateSearchTags: '',
        category: '',
        language: '',
        tempo: '',
        transpose: '',
        style: '',
        multipad: '',
        dateLastSung: '',
        dateAddedToCatalog: '',
        previousLastSungDate: '',
        lyrics: ''
    });

    useEffect(() => {
        if (open && selectedSong) {
            setSongDetails(selectedSong);
            setIsEditing(false); // Reset to view mode when opening a new song
        }
    }, [open, selectedSong]);

    const activeSong = songDetails || selectedSong;

    // Start Edit Mode
    const handleStartEdit = () => {
        if (!activeSong) return;
        setFormData({
            songNumber: activeSong.songNumber || '',
            title: activeSong.title || activeSong.songName || '',
            legacyOldBook: activeSong.legacyOldBook || '',
            legacyFileNo: activeSong.legacyFileNo || '',
            alternateSearchTags: activeSong.alternateSearchTags || '',
            category: activeSong.category || '',
            language: activeSong.language || '',
            tempo: activeSong.tempo || '',
            transpose: activeSong.transpose || '',
            style: activeSong.style || '',
            multipad: activeSong.multipad || '',
            dateLastSung: activeSong.dateLastSung || '',
            dateAddedToCatalog: activeSong.dateAddedToCatalog || '',
            previousLastSungDate: activeSong.previousLastSungDate || '',
            lyrics: activeSong.lyrics || ''
        });
        setIsEditing(true);
    };

    // Cancel Edit Mode
    const handleCancelEdit = () => {
        setIsEditing(false);
    };

    // Handle Form Change
    const handleFieldChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Helper to normalize category strings for order and whitespace insensitive comparison
    const normalizeCategory = (str) => {
        if (!str) return '';
        return str
            .toString()
            .split(',')
            .map(s => s.trim())
            .filter(Boolean)
            .sort()
            .join(',');
    };

    // Check if form data has been modified compared to original song details
    const hasChanges = useMemo(() => {
        if (!activeSong || !isEditing) return false;
        return Object.keys(formData).some(key => {
            const originalVal = (activeSong[key] ?? activeSong[key === 'title' ? 'songName' : key] ?? '').toString().trim();
            const newVal = (formData[key] ?? '').toString().trim();

            if (key === 'category') {
                return normalizeCategory(originalVal) !== normalizeCategory(newVal);
            }

            return originalVal !== newVal;
        });
    }, [activeSong, formData, isEditing]);

    // Save Edited Details via API
    const handleSave = () => {
        if (!activeSong || !hasChanges) return;
        setSaving(true);

        const updatedData = {
            ...activeSong,
            ...formData
        };

        const originalSongNumber = activeSong.songNumber;

        // Call backend PUT endpoint using original song number as path parameter
        apiClient.put(`/songs/${originalSongNumber}`, updatedData)
            .then(response => {

                const savedSong = response.data?.song || updatedData;
                const successMessage = response.data?.message;

                setSongDetails(savedSong);
                if (onSongUpdate) {
                    onSongUpdate(savedSong, originalSongNumber);
                }
                setToast({
                    open: true,
                    message: successMessage || "Song updated successfully!",
                    severity: 'success'
                });

                setSaving(false);
                setIsEditing(false);
            })
            .catch(error => {
                console.error("Failed to update song details:", error);
                const errorMessage = extractErrorMessage(error, "Failed to update song.");

                setToast({
                    open: true,
                    message: errorMessage,
                    severity: 'error'
                });
                setSaving(false);
                // Intentionally keeping isEditing true so the user can fix the issue (e.g. change duplicate songNumber)
            });
    };

    const categoryText = activeSong ? getCategoryDisplay(activeSong.category) : '';
    const languageText = activeSong ? getLanguageDisplay(activeSong.language) : '';
    const langStyle = activeSong ? getLanguageChipStyle(activeSong.language) : { bg: '#334155', color: '#cbd5e1' };
    const formattedLastSung = activeSong ? formatDateLastSung(activeSong.dateLastSung) : null;
    const formattedAddedToCatalog = activeSong ? formatDateLastSung(activeSong.dateAddedToCatalog) : null;

    const specs = [
        {
            label: 'TEMPO',
            value: activeSong?.tempo && activeSong.tempo !== 'N/A' ? `${activeSong.tempo} BPM` : 'N/A',
            isAvailable: Boolean(activeSong?.tempo && activeSong.tempo !== 'N/A')
        },
        {
            label: 'TRANSPOSE',
            value: activeSong?.transpose && activeSong.transpose !== 'N/A' ? activeSong.transpose : 'N/A',
            isAvailable: Boolean(activeSong?.transpose && activeSong.transpose !== 'N/A')
        },
        {
            label: 'STYLE',
            value: activeSong?.style && activeSong.style !== 'N/A' ? activeSong.style : 'N/A',
            isAvailable: Boolean(activeSong?.style && activeSong.style !== 'N/A')
        },
        {
            label: 'MULTIPAD',
            value: activeSong?.multipad && activeSong.multipad !== 'N/A' ? activeSong.multipad : 'N/A',
            isAvailable: Boolean(activeSong?.multipad && activeSong.multipad !== 'N/A')
        },
        {
            label: 'LAST SUNG',
            value: formattedLastSung || 'N/A',
            isAvailable: Boolean(formattedLastSung)
        },
        ...(formattedAddedToCatalog ? [{
            label: 'ADDED TO CATALOG',
            value: formattedAddedToCatalog,
            isAvailable: true
        }] : [])
    ];

    return (
        <>
            <Dialog
                open={open}
                onClose={onClose}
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
                    {activeSong ? (
                        isEditing ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, mr: 1, flexGrow: 1 }}>
                                <TextField
                                    label="Song #"
                                    value={formData.songNumber}
                                    onChange={e => handleFieldChange('songNumber', e.target.value)}
                                    size="small"
                                    sx={{ ...fieldStyle, width: 95, flexShrink: 0 }}
                                />
                                <TextField
                                    label="Song Title"
                                    value={formData.title}
                                    onChange={e => handleFieldChange('title', e.target.value)}
                                    fullWidth
                                    size="small"
                                    sx={fieldStyle}
                                />
                            </Box>
                        ) : (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, mr: 1, flexGrow: 1 }}>
                                <Box
                                    sx={{
                                        px: 1.2,
                                        py: 0.4,
                                        borderRadius: '8px',
                                        backgroundColor: '#1e3a8a',
                                        color: '#93c5fd',
                                        fontWeight: 800,
                                        fontSize: '0.95rem',
                                        flexShrink: 0
                                    }}
                                >
                                    #{activeSong.songNumber}
                                </Box>
                                <Typography
                                    variant="h5"
                                    sx={{
                                        fontWeight: 800,
                                        color: '#f8fafc',
                                        fontSize: { xs: '1.05rem', sm: '1.25rem' },
                                        lineHeight: 1.3,
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis'
                                    }}
                                >
                                    {activeSong.title || activeSong.songName}
                                </Typography>
                            </Box>
                        )
                    ) : (
                        <Typography variant="h5" sx={{ fontWeight: 800, color: '#f8fafc' }}>Song Details</Typography>
                    )}
                    <IconButton onClick={onClose} sx={{ color: '#ebf2fcff', '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)' }, flexShrink: 0 }}>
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
                    {!activeSong ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                            <CircularProgress size={32} />
                        </Box>
                    ) : isEditing ? (
                        /* EDIT MODE FORM */
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            {/* Tier 1: Language & Category Dropdowns */}
                            <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5, width: '100%', alignItems: 'stretch' }}>
                                <FormControl size="small" sx={{ ...fieldStyle, flex: 1, minWidth: 0 }}>
                                    <InputLabel id="language-select-label">Language</InputLabel>
                                    <Select
                                        labelId="language-select-label"
                                        value={formData.language}
                                        label="Language"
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
                                    rows={9}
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
                                    onClick={handleCancelEdit}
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
                                    disabled={saving || !hasChanges}
                                    onClick={handleSave}
                                    startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveRoundedIcon />}
                                    sx={{
                                        borderRadius: 2.5,
                                        px: 3,
                                        fontWeight: 700,
                                        textTransform: 'none',
                                        backgroundColor: '#2563eb',
                                        color: '#ffffff',
                                        transition: 'background-color 0.15s ease-in-out, color 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
                                        '&:hover': {
                                            backgroundColor: '#1d4ed8'
                                        },
                                        '&.Mui-disabled': {
                                            backgroundColor: '#334155 !important',
                                            color: '#64748b !important'
                                        }
                                    }}
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </Button>
                            </Box>
                        </Box>
                    ) : (
                        /* VIEW MODE */
                        <Box>
                            {/* Tier 1: Taxonomy Pills & Edit Button (Language, Category, Old Book number, File Number, Other) */}
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 2.5 }}>
                                <Chip
                                    label={`Language: ${languageText || 'N/A'}`}
                                    size="small"
                                    sx={{
                                        backgroundColor: languageText ? langStyle.bg : '#334155',
                                        color: languageText ? langStyle.color : '#94a3b8',
                                        fontWeight: 700,
                                        px: 0.75,
                                        height: '26px',
                                        fontSize: '0.775rem'
                                    }}
                                />
                                <Chip
                                    label={`Category: ${categoryText || 'N/A'}`}
                                    size="small"
                                    sx={{
                                        backgroundColor: categoryText ? '#f3e8ff' : '#334155',
                                        color: categoryText ? '#6b21a8' : '#94a3b8',
                                        fontWeight: 700,
                                        px: 0.75,
                                        height: '26px',
                                        fontSize: '0.775rem'
                                    }}
                                />
                                {activeSong.legacyOldBook && activeSong.legacyOldBook.trim() !== '' && activeSong.legacyOldBook.trim() !== '-' && (
                                    <Chip
                                        label={`Old Book number: #${activeSong.legacyOldBook.trim()}`}
                                        size="small"
                                        sx={{
                                            backgroundColor: 'rgba(168, 85, 247, 0.15)',
                                            color: '#c084fc',
                                            border: '1px solid rgba(168, 85, 247, 0.3)',
                                            fontWeight: 700,
                                            px: 0.75,
                                            height: '26px',
                                            fontSize: '0.775rem'
                                        }}
                                    />
                                )}
                                {activeSong.legacyFileNo && activeSong.legacyFileNo.trim() !== '' && activeSong.legacyFileNo.trim() !== '-' && (
                                    <Chip
                                        label={`File Number: ${activeSong.legacyFileNo.trim().toUpperCase().startsWith('F') ? activeSong.legacyFileNo.trim().toUpperCase() : `F${activeSong.legacyFileNo.trim()}`}`}
                                        size="small"
                                        sx={{
                                            backgroundColor: 'rgba(56, 189, 248, 0.15)',
                                            color: '#38bdf8',
                                            border: '1px solid rgba(56, 189, 248, 0.3)',
                                            fontWeight: 700,
                                            px: 0.75,
                                            height: '26px',
                                            fontSize: '0.775rem'
                                        }}
                                    />
                                )}
                                {activeSong.alternateSearchTags && activeSong.alternateSearchTags.trim() !== '' && activeSong.alternateSearchTags.trim() !== '-' && (
                                    <Chip
                                        label={`Alt: ${activeSong.alternateSearchTags.trim()}`}
                                        size="small"
                                        sx={{
                                            backgroundColor: 'rgba(251, 191, 36, 0.15)',
                                            color: '#fbbf24',
                                            border: '1px solid rgba(251, 191, 36, 0.3)',
                                            fontWeight: 700,
                                            px: 0.75,
                                            height: '26px',
                                            fontSize: '0.775rem'
                                        }}
                                    />
                                )}

                                {/* Synchronized Smooth Edit Button */}
                                <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<EditRoundedIcon sx={{ fontSize: '0.9rem !important' }} />}
                                    onClick={handleStartEdit}
                                    sx={{
                                        ml: 'auto',
                                        borderRadius: 2.5,
                                        borderColor: '#5d9bffff',
                                        color: '#60a5fa',
                                        backgroundColor: 'rgba(59, 130, 246, 0.12)',
                                        fontWeight: 700,
                                        fontSize: '0.775rem',
                                        py: 0.35,
                                        px: 1.75,
                                        textTransform: 'none',
                                        transition: 'all 0.2s ease-in-out',
                                        '& .MuiButton-startIcon': {
                                            transition: 'inherit'
                                        },
                                        '&:hover': {
                                            borderColor: '#2563eb',
                                            color: '#ffffff',
                                            backgroundColor: '#2563eb'
                                        }
                                    }}
                                >
                                    Edit Details
                                </Button>
                            </Box>

                            {/* Tier 2: Performance Spec Strip */}
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 1.75,
                                    mb: 3,
                                    backgroundColor: '#0f172a',
                                    borderRadius: 3,
                                    border: '1px solid #334155',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-around',
                                    flexWrap: 'wrap',
                                    gap: 2
                                }}
                            >
                                {specs.map((spec) => (
                                    <Box key={spec.label} sx={{ textAlign: 'center', px: 1 }}>
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                color: '#94a3b8',
                                                fontWeight: 700,
                                                letterSpacing: '0.06em',
                                                fontSize: '0.675rem',
                                                display: 'block',
                                                mb: 0.25
                                            }}
                                        >
                                            {spec.label}
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                fontWeight: spec.isAvailable ? 800 : 600,
                                                color: spec.isAvailable ? '#f8fafc' : '#64748b',
                                                fontSize: '0.925rem'
                                            }}
                                        >
                                            {spec.value}
                                        </Typography>
                                    </Box>
                                ))}
                            </Paper>

                            {/* Lyrics Heading */}
                            <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1.25 }}>
                                Song Lyrics
                            </Typography>

                            {/* Lyrics Area */}
                            <Box
                                sx={{
                                    backgroundColor: '#0f172a',
                                    border: '1px solid #334155',
                                    borderRadius: 3,
                                    p: '6px',
                                    overflow: 'hidden'
                                }}
                            >
                                <Box
                                    sx={{
                                        py: 2.25,
                                        px: 2.25,
                                        pr: 1.75,
                                        maxHeight: '380px',
                                        overflowY: 'auto',
                                        borderRadius: 2,
                                        '&::-webkit-scrollbar': {
                                            width: '6px'
                                        },
                                        '&::-webkit-scrollbar-track': {
                                            backgroundColor: 'transparent'
                                        },
                                        '&::-webkit-scrollbar-thumb': {
                                            backgroundColor: '#334155',
                                            borderRadius: '6px'
                                        },
                                        '&::-webkit-scrollbar-thumb:hover': {
                                            backgroundColor: '#475569'
                                        }
                                    }}
                                >
                                    {loading ? (
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 3, justifyContent: 'center' }}>
                                            <CircularProgress size={24} thickness={4} />
                                            <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                                Fetching lyrics...
                                            </Typography>
                                        </Box>
                                    ) : (
                                        <Typography
                                            variant="body1"
                                            sx={{
                                                whiteSpace: 'pre-wrap',
                                                fontFamily: "'Plus Jakarta Sans', Georgia, serif",
                                                fontSize: '1.025rem',
                                                lineHeight: 1.8,
                                                color: '#e2e8f0'
                                            }}
                                        >
                                            {activeSong.lyrics || "No lyrics available for this song."}
                                        </Typography>
                                    )}
                                </Box>
                            </Box>
                        </Box>
                    )}
                </DialogContent>
            </Dialog>
            <AppToast
                open={toast.open}
                message={toast.message}
                severity={toast.severity}
                onClose={handleCloseToast}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            />
        </>
    );
});

export default SongModal;