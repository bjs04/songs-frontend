import { useState, useCallback, useRef, useEffect, memo } from 'react';
import dayjs from 'dayjs';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, Box, Typography, IconButton, TextField, CircularProgress,
    Card, CardContent, Tooltip, MenuItem, Checkbox, ListItemText,
    FormControl, Select, InputLabel
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { apiClient } from '../apiClient';
import { extractErrorMessage } from '../utils/songUtils';
import { CATEGORY_OPTIONS as CATEGORIES, LANGUAGE_OPTIONS as LANGUAGES } from '../utils/songConstants';
import { modalFieldStyle as fieldStyle, selectMenuProps as menuProps } from '../styles/formStyles';
import AppToast from './common/AppToast';

/**
 * Memoized Card component for editing a single parsed song in Step 2.
 * Prevents re-rendering all 14+ cards on every keystroke, delivering 0ms instant typing.
 */
const BulkImportSongCard = memo(function BulkImportSongCard({ song, index, onFieldChange, onRemove }) {
    const borderColor = index % 2 === 0 ? '#3b82f6' : '#f43f5e';

    return (
        <Card sx={{
            backgroundColor: '#0f172a',
            border: '1px solid #334155',
            borderLeft: `4px solid ${borderColor}`,
            borderRadius: 2,
            overflow: 'visible'
        }}>
            <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#f8fafc' }}>
                        Song {index + 1}
                    </Typography>
                    <Tooltip title="Remove Song">
                        <IconButton
                            size="small"
                            onClick={() => onRemove(song.id)}
                            sx={{ color: '#ef4444', '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.1)' } }}
                        >
                            <DeleteOutlineRoundedIcon />
                        </IconButton>
                    </Tooltip>
                </Box>

                <Box sx={{ display: 'flex', gap: 1.5, mb: 2, width: '100%' }}>
                    <TextField
                        label="Title"
                        value={song.title}
                        onChange={(e) => onFieldChange(song.id, 'title', e.target.value)}
                        size="small"
                        required
                        sx={{ ...fieldStyle, flex: 2, minWidth: 0 }}
                    />
                    <TextField
                        select
                        label="Language"
                        value={song.language}
                        onChange={(e) => onFieldChange(song.id, 'language', e.target.value)}
                        size="small"
                        required
                        sx={{ ...fieldStyle, flex: 1, minWidth: 0 }}
                        SelectProps={{ MenuProps: menuProps }}
                    >
                        {LANGUAGES.map(lang => (
                            <MenuItem key={lang.value} value={lang.value}>{lang.label}</MenuItem>
                        ))}
                    </TextField>
                    <FormControl size="small" required sx={{ ...fieldStyle, flex: 1, minWidth: 0 }}>
                        <InputLabel id={`category-label-${song.id}`} required>Category</InputLabel>
                        <Select
                            labelId={`category-label-${song.id}`}
                            label="Category *"
                            multiple
                            value={song.category ? song.category.split(',').map(s => s.trim()).filter(Boolean) : []}
                            onChange={(e) => {
                                const val = e.target.value;
                                const strVal = typeof val === 'string' ? val : val.join(',');
                                onFieldChange(song.id, 'category', strVal);
                            }}
                            renderValue={(selected) => (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, minHeight: '24px' }}>
                                    {selected.map((val) => {
                                        const opt = CATEGORIES.find(o => o.value === val);
                                        const label = opt ? opt.label : val;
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
                                                {label}
                                            </Box>
                                        );
                                    })}
                                </Box>
                            )}
                            MenuProps={menuProps}
                        >
                            {CATEGORIES.map(cat => {
                                const selectedCats = song.category ? song.category.split(',').map(s => s.trim()) : [];
                                const isSelected = selectedCats.includes(cat.value);
                                return (
                                    <MenuItem key={cat.value} value={cat.value} sx={{ py: 0.5 }}>
                                        <Checkbox
                                            checked={isSelected}
                                            size="small"
                                            sx={{
                                                color: '#64748b',
                                                '&.Mui-checked': { color: '#8b5cf6' },
                                                p: 0.5,
                                                mr: 1
                                            }}
                                        />
                                        <ListItemText
                                            primary={`${cat.label} (${cat.value})`}
                                            primaryTypographyProps={{ fontSize: '0.78125rem', color: '#f8fafc' }}
                                        />
                                    </MenuItem>
                                );
                            })}
                        </Select>
                    </FormControl>
                </Box>

                {/* Row 2: Tempo, Transpose, Style, Multipad (4 equal-width columns) */}
                <Box sx={{ display: 'flex', gap: 1.5, mb: 2, width: '100%' }}>
                    <TextField
                        label="Tempo"
                        value={song.tempo}
                        onChange={(e) => onFieldChange(song.id, 'tempo', e.target.value)}
                        size="small"
                        sx={{ ...fieldStyle, flex: 1, minWidth: 0 }}
                    />
                    <TextField
                        label="Transpose"
                        value={song.transpose}
                        onChange={(e) => onFieldChange(song.id, 'transpose', e.target.value)}
                        size="small"
                        sx={{ ...fieldStyle, flex: 1, minWidth: 0 }}
                    />
                    <TextField
                        label="Style"
                        value={song.style || ''}
                        onChange={(e) => onFieldChange(song.id, 'style', e.target.value)}
                        size="small"
                        sx={{ ...fieldStyle, flex: 1, minWidth: 0 }}
                    />
                    <TextField
                        label="Multipad"
                        value={song.multipad || ''}
                        onChange={(e) => onFieldChange(song.id, 'multipad', e.target.value)}
                        size="small"
                        sx={{ ...fieldStyle, flex: 1, minWidth: 0 }}
                    />
                </Box>

                {/* Row 3: Last Sung Date & Added to Catalog (2 equal-width columns) */}
                <Box sx={{ display: 'flex', gap: 1.5, mb: 2, width: '100%' }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <DatePicker
                            label="Last Sung"
                            format="DD/MM/YYYY"
                            value={song.dateLastSung ? dayjs(song.dateLastSung, ['YYYY-MM-DD', 'DD-MM-YYYY', 'DD/MM/YYYY']) : null}
                            onChange={(newValue) => {
                                const formattedDate = newValue && newValue.isValid() ? newValue.format('YYYY-MM-DD') : '';
                                onFieldChange(song.id, 'dateLastSung', formattedDate);
                            }}
                            sx={{ ...fieldStyle, width: '100%' }}
                            slotProps={{
                                textField: {
                                    size: "small",
                                    fullWidth: true,
                                    variant: "outlined",
                                    sx: { ...fieldStyle, width: '100%' }
                                },
                                day: {
                                    sx: {
                                        color: '#f8fafc !important',
                                        fontWeight: '600 !important',
                                        '&:not(.Mui-selected)': { color: '#f8fafc !important' },
                                        '&:hover': { backgroundColor: '#1e293b !important' },
                                        '&.Mui-selected': {
                                            backgroundColor: '#2563eb !important',
                                            color: '#ffffff !important',
                                            fontWeight: '700 !important',
                                            '&:hover': { backgroundColor: '#1d4ed8 !important' }
                                        },
                                        '&.MuiPickersDay-today': { borderColor: '#3b82f6 !important' }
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
                            }}
                        />
                    </Box>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <DatePicker
                            label="Added to Catalog"
                            format="DD/MM/YYYY"
                            value={song.dateAddedToCatalog ? dayjs(song.dateAddedToCatalog, ['YYYY-MM-DD', 'DD-MM-YYYY', 'DD/MM/YYYY']) : null}
                            onChange={(newValue) => {
                                const formattedDate = newValue && newValue.isValid() ? newValue.format('YYYY-MM-DD') : '';
                                onFieldChange(song.id, 'dateAddedToCatalog', formattedDate);
                            }}
                            sx={{ ...fieldStyle, width: '100%' }}
                            slotProps={{
                                textField: {
                                    size: "small",
                                    fullWidth: true,
                                    variant: "outlined",
                                    sx: { ...fieldStyle, width: '100%' }
                                },
                                day: {
                                    sx: {
                                        color: '#f8fafc !important',
                                        fontWeight: '600 !important',
                                        '&:not(.Mui-selected)': { color: '#f8fafc !important' },
                                        '&:hover': { backgroundColor: '#1e293b !important' },
                                        '&.Mui-selected': {
                                            backgroundColor: '#2563eb !important',
                                            color: '#ffffff !important',
                                            fontWeight: '700 !important',
                                            '&:hover': { backgroundColor: '#1d4ed8 !important' }
                                        },
                                        '&.MuiPickersDay-today': { borderColor: '#3b82f6 !important' }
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
                            }}
                        />
                    </Box>
                </Box>

                <Box sx={{ mb: 1 }}>
                    <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1 }}>
                        Song Lyrics
                    </Typography>
                    <TextField
                        multiline
                        minRows={6}
                        maxRows={10}
                        value={song.lyrics}
                        onChange={(e) => onFieldChange(song.id, 'lyrics', e.target.value)}
                        fullWidth
                        size="small"
                        sx={{
                            backgroundColor: '#0f172a',
                            borderRadius: '8px',
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '8px',
                                backgroundColor: '#0f172a',
                                color: '#f8fafc !important',
                                p: 1.5,
                                alignItems: 'flex-start',
                                fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
                                fontSize: '0.875rem',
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
                            '& .MuiInputBase-input': {
                                fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
                                fontSize: '0.875rem',
                                color: '#f8fafc !important',
                                WebkitTextFillColor: '#f8fafc !important',
                                lineHeight: 1.6,
                                '&::-webkit-scrollbar': { width: '8px' },
                                '&::-webkit-scrollbar-track': { background: '#1e293b', borderRadius: '4px' },
                                '&::-webkit-scrollbar-thumb': { background: '#475569', borderRadius: '4px' },
                                '&::-webkit-scrollbar-thumb:hover': { background: '#64748b' }
                            }
                        }}
                    />
                </Box>
            </CardContent>
        </Card>
    );
});

export default function BulkImportModal({ open, onClose, onSongsAdded }) {
    const [step, setStep] = useState(1);
    const [rawText, setRawText] = useState('');
    const [parsedSongs, setParsedSongs] = useState([]);
    const [processing, setProcessing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [toast, setToast] = useState({ open: false, message: '', severity: 'info' });

    const dialogContentRef = useRef(null);

    // Auto-scroll to the very top whenever we enter Step 2 (Review)
    useEffect(() => {
        if (step === 2 && dialogContentRef.current) {
            dialogContentRef.current.scrollTop = 0;
        }
    }, [step]);

    const handleCloseToast = (event, reason) => {
        if (reason === 'clickaway') return;
        setToast({ ...toast, open: false });
    };

    const handleClose = () => {
        setStep(1);
        setRawText('');
        setParsedSongs([]);
        onClose();
    };

    const handleProcessWithAI = async () => {
        if (!rawText.trim()) return;
        setProcessing(true);

        try {
            const response = await apiClient.post('/songs/bulk-parse', { text: rawText });
            const today = dayjs().format('YYYY-MM-DD');
            const rawSongs = Array.isArray(response.data)
                ? response.data
                : (response.data?.songs || response.data?.parsedSongs || response.data?.data || []);

            if (!rawSongs || rawSongs.length === 0) {
                setToast({
                    open: true,
                    message: "No songs could be detected in the provided text. Please verify the input text and try again.",
                    severity: 'warning'
                });
                return;
            }

            const songs = rawSongs.map((song, index) => ({
                id: Date.now() + index, // stable id for UI rendering & memoization
                title: song.title || song.songName || '',
                lyrics: song.lyrics || '',
                language: song.language || 'E',
                category: song.category || '',
                tempo: song.tempo || '',
                transpose: song.transpose || '',
                style: song.style || '',
                multipad: song.multipad || '',
                dateLastSung: '',
                dateAddedToCatalog: today
            }));
            setParsedSongs(songs);
            setStep(2);
        } catch (error) {
            console.warn("Backend bulk-parse failed.", error);
            const errorMessage = extractErrorMessage(error, "Failed to parse songs. Please check backend connection.");
            setToast({ open: true, message: errorMessage, severity: 'error' });
        } finally {
            setProcessing(false);
        }
    };

    const handleFieldChange = useCallback((id, field, value) => {
        setParsedSongs(prev => prev.map(song => song.id === id ? { ...song, [field]: value } : song));
    }, []);

    const handleRemoveSong = useCallback((id) => {
        setParsedSongs(prev => {
            const updated = prev.filter(song => song.id !== id);
            if (updated.length === 0) setStep(1);
            return updated;
        });
    }, []);

    // Validate mandatory fields (Title, Language, Category) before opening confirmation
    const handlePreSubmit = () => {
        const invalidIndex = parsedSongs.findIndex(s => !s.title?.trim() || !s.language || !s.category?.trim());
        if (invalidIndex !== -1) {
            const invalidSong = parsedSongs[invalidIndex];
            const missingFields = [];
            if (!invalidSong.title?.trim()) missingFields.push('Title');
            if (!invalidSong.language) missingFields.push('Language');
            if (!invalidSong.category?.trim()) missingFields.push('Category');

            setToast({
                open: true,
                message: `Song ${invalidIndex + 1} is missing mandatory field(s): ${missingFields.join(', ')}.`,
                severity: 'error'
            });
            return;
        }
        setConfirmOpen(true);
    };

    const handleConfirmAndSave = async () => {
        setSaving(true);
        try {
            // Omit temporary UI id from payload sent to backend
            const payload = parsedSongs.map(({ id, ...songData }) => songData);

            // Use bulk endpoint, fallback to looping over single if it fails
            let savedSongs = [];
            try {
                const response = await apiClient.post('/songs/bulk-insert', payload);
                savedSongs = Array.isArray(response.data) ? response.data : (response.data?.songs || response.data);
            } catch (bulkError) {
                console.warn("Bulk save endpoint failed, falling back to individual saves", bulkError);
                const promises = payload.map(song => apiClient.post('/songs', song));
                const results = await Promise.all(promises);
                savedSongs = results.map(res => res.data.song || res.data);
            }

            if (onSongsAdded) {
                onSongsAdded(savedSongs);
            }
            setToast({ open: true, message: "Successfully inserted songs!", severity: 'success' });

            setTimeout(() => {
                handleClose();
                setSaving(false);
            }, 1000);

        } catch (error) {
            console.error("Failed to insert songs:", error);
            const errorMessage = extractErrorMessage(error, "Failed to insert some songs.");
            setToast({ open: true, message: errorMessage, severity: 'error' });
            setSaving(false);
        }
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Dialog
                open={open}
                onClose={handleClose}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    sx: {
                        position: 'relative',
                        borderRadius: 4,
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                        backgroundColor: '#1e293b',
                        color: '#f8fafc',
                        border: '1px solid #334155',
                        minHeight: '80vh',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden'
                    }
                }}
            >
                {/* Global Modal AI Processing Overlay with smooth 0.5s fade animation */}
                <Box
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: 'rgba(15, 23, 42, 0.85)',
                        backdropFilter: 'blur(5px)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 2,
                        zIndex: 1300,
                        opacity: processing ? 1 : 0,
                        visibility: processing ? 'visible' : 'hidden',
                        transition: 'opacity 0.5s ease-in-out, visibility 0.5s ease-in-out',
                        pointerEvents: processing ? 'auto' : 'none'
                    }}
                >
                    <CircularProgress size={52} sx={{ color: '#8b5cf6' }} />
                    <Box sx={{ textAlign: 'center', px: 2 }}>
                        <Typography sx={{ color: '#f8fafc', fontWeight: 800, fontSize: '1.2rem', mb: 0.5 }}>
                            AI is analyzing and extracting your songs...
                        </Typography>
                        <Typography sx={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                            Structuring titles, lyrics, categories, and performance metadata
                        </Typography>
                    </Box>
                </Box>

                {/* Header */}
                <DialogTitle sx={{ m: 0, px: 3, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0f172a' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <AutoAwesomeRoundedIcon sx={{ color: '#8b5cf6' }} />
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#f8fafc' }}>
                            {step === 1 ? 'Bulk Import with AI' : 'Review & Edit Songs'}
                        </Typography>
                    </Box>
                    <IconButton onClick={handleClose} sx={{ color: '#ebf2fc', '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)' } }}>
                        <CloseRoundedIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent ref={dialogContentRef} sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#0f172a' }}>

                    {step === 1 ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 2 }}>
                            <Typography sx={{ color: '#94a3b8', fontSize: '0.925rem' }}>
                                Paste the raw, unformatted text containing multiple songs below. The AI will extract titles, lyrics, and metadata automatically.
                            </Typography>
                            <TextField
                                multiline
                                fullWidth
                                disabled={processing}
                                minRows={14}
                                placeholder="Paste your songs here (e.g. from Word or Excel)..."
                                value={rawText}
                                onChange={(e) => setRawText(e.target.value)}
                                sx={{
                                    backgroundColor: processing ? '#0f172a' : '#1e293b',
                                    borderRadius: '8px',
                                    flexGrow: 1,
                                    transition: 'all 0.2s ease-in-out',
                                    opacity: processing ? 0.4 : 1,
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '8px',
                                        backgroundColor: processing ? '#0f172a' : '#1e293b',
                                        color: '#f8fafc !important',
                                        p: 2,
                                        alignItems: 'flex-start',
                                        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
                                        fontSize: '0.875rem',
                                        cursor: processing ? 'not-allowed' : 'text',
                                        '& fieldset': {
                                            borderColor: processing ? '#1e293b !important' : '#334155 !important',
                                            borderWidth: '1px !important'
                                        },
                                        '&:hover fieldset': {
                                            borderColor: processing ? '#1e293b !important' : '#475569 !important'
                                        },
                                        '&.Mui-focused fieldset': {
                                            borderColor: '#3b82f6 !important'
                                        }
                                    },
                                    '& .MuiInputBase-input': {
                                        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
                                        fontSize: '0.875rem',
                                        color: '#f8fafc !important',
                                        WebkitTextFillColor: '#f8fafc !important',
                                        lineHeight: 1.6,
                                        cursor: processing ? 'not-allowed' : 'text',
                                        '&::placeholder': {
                                            color: '#64748b',
                                            opacity: 1
                                        }
                                    }
                                }}
                            />
                        </Box>
                    ) : (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, backgroundColor: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: 2, mb: 1 }}>
                                <InfoOutlinedIcon sx={{ color: '#3b82f6' }} />
                                <Typography sx={{ color: '#e2e8f0', fontSize: '0.925rem' }}>
                                    AI successfully extracted <strong style={{ color: '#ffffff' }}>{parsedSongs.length} song(s)</strong>. Please review the details below and fill in any missing fields before saving.
                                </Typography>
                            </Box>

                            {parsedSongs.map((song, index) => (
                                <BulkImportSongCard
                                    key={song.id}
                                    song={song}
                                    index={index}
                                    onFieldChange={handleFieldChange}
                                    onRemove={handleRemoveSong}
                                />
                            ))}
                        </Box>
                    )}
                </DialogContent>

                <DialogActions sx={{ p: 3, backgroundColor: '#0f172a', borderTop: '1px solid #334155' }}>
                    <Button
                        onClick={handleClose}
                        sx={{
                            borderRadius: 2.5,
                            px: 3,
                            fontWeight: 700,
                            textTransform: 'none',
                            color: '#94a3b8',
                            '&:hover': { color: '#f8fafc', backgroundColor: 'rgba(255,255,255,0.05)' }
                        }}
                    >
                        Cancel
                    </Button>

                    {step === 1 ? (
                        <Button
                            variant="contained"
                            onClick={handleProcessWithAI}
                            disabled={!rawText.trim() || processing}
                            startIcon={processing ? <CircularProgress size={18} color="inherit" /> : <AutoAwesomeRoundedIcon />}
                            sx={{
                                borderRadius: 2.5,
                                px: 3,
                                fontWeight: 700,
                                textTransform: 'none',
                                backgroundColor: '#8b5cf6',
                                color: '#ffffff',
                                transition: 'all 0.15s ease-in-out !important',
                                '&:hover': { backgroundColor: '#7c3aed' },
                                '&.Mui-disabled': {
                                    backgroundColor: '#334155 !important',
                                    color: '#64748b !important',
                                    transition: 'all 0.15s ease-in-out !important'
                                }
                            }}
                        >
                            {processing ? 'Processing...' : 'Process with AI'}
                        </Button>
                    ) : (
                        <Button
                            variant="contained"
                            onClick={handlePreSubmit}
                            disabled={saving || parsedSongs.length === 0}
                            startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <CheckCircleOutlineRoundedIcon />}
                            sx={{
                                borderRadius: 2.5,
                                px: 3,
                                fontWeight: 700,
                                textTransform: 'none',
                                backgroundColor: '#10b981',
                                color: '#ffffff',
                                transition: 'all 0.15s ease-in-out !important',
                                '&:hover': { backgroundColor: '#059669' },
                                '&.Mui-disabled': {
                                    backgroundColor: '#334155 !important',
                                    color: '#64748b !important',
                                    transition: 'all 0.15s ease-in-out !important'
                                }
                            }}
                        >
                            Confirm & Save All
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

            {/* Confirmation Dialog Before Bulk Insert */}
            <Dialog
                open={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                maxWidth="xs"
                fullWidth
                PaperProps={{
                    sx: {
                        backgroundColor: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: 3,
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
                    }
                }}
            >
                <DialogTitle sx={{ fontWeight: 800, color: '#f8fafc', backgroundColor: '#1e293b', pt: 3, px: 3 }}>
                    Confirm Bulk Import
                </DialogTitle>
                <DialogContent sx={{ backgroundColor: '#1e293b', px: 3, py: 1 }}>
                    <Typography sx={{ color: '#94a3b8 !important', fontSize: '0.95rem', lineHeight: 1.6 }}>
                        Are you sure you want to insert all <strong style={{ color: '#f8fafc' }}>{parsedSongs.length} songs</strong> into the catalog?
                    </Typography>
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
                        onClick={() => {
                            setConfirmOpen(false);
                            handleConfirmAndSave();
                        }}
                        variant="contained"
                        sx={{
                            backgroundColor: '#10b981',
                            color: '#ffffff',
                            fontWeight: 700,
                            borderRadius: 2,
                            px: 3,
                            boxShadow: '0 4px 14px 0 rgba(16, 185, 129, 0.39)',
                            '&:hover': { backgroundColor: '#059669' }
                        }}
                        autoFocus
                    >
                        Confirm & Save
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Elevated Toast Notification */}
            <AppToast
                open={toast.open}
                message={toast.message}
                severity={toast.severity}
                onClose={handleCloseToast}
                autoHideDuration={4000}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            />
        </LocalizationProvider>
    );
}
