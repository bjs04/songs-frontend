import { memo } from 'react';
import { Paper, Box, Typography, Chip, Checkbox } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { getCategoryDisplay, getLanguageDisplay, getLanguageChipStyle, formatDateLastSung, getMatchingLyricsSnippet } from '../utils/songUtils';
import HighlightText from './HighlightText';

const SongRow = memo(function SongRow({
    song,
    onClick,
    highlightQuery = '',
    serialNumber,
    isSelectMode = false,
    isSelected = false,
    onToggleSelect
}) {
    const categoryText = getCategoryDisplay(song.category);
    const languageText = getLanguageDisplay(song.language);
    const langStyle = getLanguageChipStyle(song.language);
    const lastSungText = formatDateLastSung(song.dateLastSung);
    const lyricsSnippet = getMatchingLyricsSnippet(song.lyrics, highlightQuery);

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1.25 }, mb: 1.5, width: '100%' }}>
            {/* Selection Checkbox in Select Mode */}
            {isSelectMode && (
                <Checkbox
                    checked={isSelected}
                    onChange={(e) => {
                        e.stopPropagation();
                        if (onToggleSelect) onToggleSelect(song);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    sx={{
                        color: '#64748b',
                        '&.Mui-checked': {
                            color: '#38bdf8'
                        },
                        p: 0.5,
                        flexShrink: 0
                    }}
                />
            )}

            {serialNumber !== undefined && (
                <Typography
                    variant="body2"
                    sx={{
                        minWidth: { xs: '20px', sm: '28px' },
                        textAlign: 'right',
                        color: isSelected ? '#38bdf8' : '#64748b',
                        fontWeight: 700,
                        fontSize: { xs: '0.8rem', sm: '0.875rem' },
                        userSelect: 'none',
                        flexShrink: 0,
                        letterSpacing: '-0.02em'
                    }}
                >
                    {serialNumber}
                </Typography>
            )}
            <Paper
                elevation={0}
                onClick={() => {
                    if (isSelectMode && onToggleSelect) {
                        onToggleSelect(song);
                    } else {
                        onClick(song);
                    }
                }}
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    p: { xs: 1.75, sm: 2 },
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: isSelected ? '#1e293b' : '#1e293b',
                    border: '1px solid',
                    borderColor: isSelected ? '#38bdf8' : 'rgba(250, 204, 21, 0.35)',
                    boxShadow: isSelected ? '0 0 15px -3px rgba(56, 189, 248, 0.25)' : 'none',
                    borderRadius: 3,
                    cursor: 'pointer',
                    transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                        backgroundColor: '#334155',
                        borderColor: isSelected ? '#38bdf8' : 'rgba(250, 204, 21, 0.85)',
                        transform: 'translateX(3px)',
                        boxShadow: isSelected ? '0 0 20px -2px rgba(56, 189, 248, 0.35)' : '0 4px 20px -2px rgba(250, 204, 21, 0.12)',
                        '& .view-lyrics-text': {
                            color: isSelected ? '#38bdf8' : '#facc15'
                        },
                        '& .arrow-icon': {
                            transform: 'translateX(3px)',
                            color: isSelected ? '#38bdf8' : '#facc15'
                        }
                    }
                }}
            >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2.5 }, flexGrow: 1, minWidth: 0, mr: 1 }}>
                {/* Song Number Badge */}
                <Box
                    sx={{
                        minWidth: 46,
                        height: 38,
                        px: 1,
                        borderRadius: '10px',
                        backgroundColor: '#274596ff',
                        color: '#93c5fd',
                        fontWeight: 800,
                        fontSize: '0.9rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                    }}
                >
                    #<HighlightText text={song.songNumber} highlight={highlightQuery} />
                </Box>

                {/* Song Title & Meta Info */}
                <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 700,
                            color: '#f8fafc',
                            fontSize: { xs: '0.975rem', sm: '1.05rem' },
                            lineHeight: 1.3,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                        }}
                    >
                        <HighlightText text={song.title || song.songName} highlight={highlightQuery} />
                    </Typography>

                    {/* Meta Chips: 1. Language, 2. Category, 3. Old Book, 4. File No, 5. Other Tags, 6. Style, 7. Last Sung */}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.5, alignItems: 'center' }}>
                        {languageText && (
                            <Chip
                                label={<HighlightText text={languageText} highlight={highlightQuery} />}
                                size="small"
                                sx={{
                                    backgroundColor: langStyle.bg,
                                    color: langStyle.color,
                                    fontWeight: 600,
                                    fontSize: '0.7rem',
                                    borderRadius: '6px',
                                    height: '22px'
                                }}
                            />
                        )}
                        {categoryText && (
                            <Chip
                                label={<HighlightText text={categoryText} highlight={highlightQuery} />}
                                size="small"
                                sx={{
                                    backgroundColor: '#f3e8ff',
                                    color: '#6b21a8',
                                    fontWeight: 600,
                                    fontSize: '0.7rem',
                                    borderRadius: '6px',
                                    height: '22px'
                                }}
                            />
                        )}
                        {song.legacyOldBook && song.legacyOldBook.trim() !== '' && song.legacyOldBook.trim() !== '-' && (
                            <Chip
                                label={<HighlightText text={`Old Book: #${song.legacyOldBook.trim()}`} highlight={highlightQuery} />}
                                size="small"
                                sx={{
                                    backgroundColor: 'rgba(168, 85, 247, 0.15)',
                                    color: '#c084fc',
                                    border: '1px solid rgba(168, 85, 247, 0.3)',
                                    fontWeight: 600,
                                    fontSize: '0.7rem',
                                    borderRadius: '6px',
                                    height: '22px'
                                }}
                            />
                        )}
                        {song.legacyFileNo && song.legacyFileNo.trim() !== '' && song.legacyFileNo.trim() !== '-' && (
                            <Chip
                                label={<HighlightText text={`File: ${song.legacyFileNo.trim().toUpperCase().startsWith('F') ? song.legacyFileNo.trim().toUpperCase() : `F${song.legacyFileNo.trim()}`}`} highlight={highlightQuery} />}
                                size="small"
                                sx={{
                                    backgroundColor: 'rgba(56, 189, 248, 0.15)',
                                    color: '#38bdf8',
                                    border: '1px solid rgba(56, 189, 248, 0.3)',
                                    fontWeight: 600,
                                    fontSize: '0.7rem',
                                    borderRadius: '6px',
                                    height: '22px'
                                }}
                            />
                        )}
                        {song.alternateSearchTags && song.alternateSearchTags.trim() !== '' && song.alternateSearchTags.trim() !== '-' && (
                            <Chip
                                label={<HighlightText text={`Alt: ${song.alternateSearchTags.trim()}`} highlight={highlightQuery} />}
                                size="small"
                                sx={{
                                    backgroundColor: 'rgba(251, 191, 36, 0.15)',
                                    color: '#fbbf24',
                                    border: '1px solid rgba(251, 191, 36, 0.3)',
                                    fontWeight: 600,
                                    fontSize: '0.7rem',
                                    borderRadius: '6px',
                                    height: '22px'
                                }}
                            />
                        )}
                        {song.style && (
                            <Chip
                                label={<HighlightText text={song.style} highlight={highlightQuery} />}
                                size="small"
                                sx={{
                                    backgroundColor: 'rgba(236, 72, 153, 0.15)',
                                    color: '#f472b6',
                                    border: '1px solid rgba(236, 72, 153, 0.3)',
                                    fontWeight: 600,
                                    fontSize: '0.7rem',
                                    borderRadius: '6px',
                                    height: '22px'
                                }}
                            />
                        )}
                        <Chip
                            label={`Last sung on: ${lastSungText || 'N/A'}`}
                            size="small"
                            sx={{
                                backgroundColor: lastSungText ? '#e0f2fe' : 'rgba(255, 255, 255, 0.06)',
                                color: lastSungText ? '#0369a1' : '#94a3b8',
                                fontWeight: 700,
                                fontSize: '0.7rem',
                                borderRadius: '6px',
                                height: '22px'
                            }}
                        />
                    </Box>

                    {/* Optional Matching Lyrics Snippet Preview */}
                    {lyricsSnippet && (
                        <Typography
                            variant="caption"
                            sx={{
                                display: 'block',
                                color: '#94a3b8',
                                fontSize: '0.75rem',
                                mt: 0.5,
                                fontStyle: 'italic',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                maxWidth: '100%'
                            }}
                        >
                            <span style={{ color: '#64748b', fontStyle: 'normal' }}>Lyrics: </span>
                            <HighlightText text={lyricsSnippet} highlight={highlightQuery} />
                        </Typography>
                    )}
                </Box>
            </Box>

            {/* Action Arrow / View Lyrics */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0, color: '#94a3b8' }}>
                <Typography
                    className="view-lyrics-text"
                    variant="body2"
                    sx={{
                        fontWeight: 700,
                        display: { xs: 'none', sm: 'inline' },
                        fontSize: '0.875rem',
                        color: '#94a3b8',
                        transition: 'color 0.15s ease'
                    }}
                >
                    View Lyrics
                </Typography>
                <ChevronRightRoundedIcon className="arrow-icon" sx={{ transition: 'all 0.15s ease', color: '#94a3b8' }} />
            </Box>
        </Paper>
        </Box>
    );
});

export default SongRow;

