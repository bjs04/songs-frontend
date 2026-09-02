import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  Paper,
  Tooltip
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import PlaylistPlayRoundedIcon from '@mui/icons-material/PlaylistPlayRounded';
import { getCategoryDisplay, formatDateLastSung } from '../utils/songUtils';

export default function SetlistModal({
  open,
  onClose,
  selectedSongs = [],
  onReorder,
  onRemoveSong,
  onClearAll,
  onSongClick
}) {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  // Move song up in list
  const handleMoveUp = useCallback((index, e) => {
    e.stopPropagation();
    if (index === 0) return;
    const newItems = [...selectedSongs];
    const [moved] = newItems.splice(index, 1);
    newItems.splice(index - 1, 0, moved);
    onReorder(newItems);
  }, [selectedSongs, onReorder]);

  // Move song down in list
  const handleMoveDown = useCallback((index, e) => {
    e.stopPropagation();
    if (index === selectedSongs.length - 1) return;
    const newItems = [...selectedSongs];
    const [moved] = newItems.splice(index, 1);
    newItems.splice(index + 1, 0, moved);
    onReorder(newItems);
  }, [selectedSongs, onReorder]);

  // Drag and Drop handlers with smooth push-down feedback
  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    setDragOverIndex(null);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newItems = [...selectedSongs];
    const [draggedItem] = newItems.splice(draggedIndex, 1);
    newItems.splice(targetIndex, 0, draggedItem);
    onReorder(newItems);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      disableRestoreFocus
      transitionDuration={{ enter: 140, exit: 100 }}
      PaperProps={{
        sx: {
          borderRadius: 4,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
          backgroundColor: '#0f172a',
          color: '#f8fafc',
          border: '1px solid #334155',
          overflow: 'hidden'
        }
      }}
    >
      {/* Header with Title & Action Controls */}
      <DialogTitle
        sx={{
          m: 0,
          px: { xs: 2, sm: 3 },
          py: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#1e293b',
          borderBottom: '1px solid #334155'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 38,
              height: 38,
              borderRadius: 2.5,
              backgroundColor: 'rgba(37, 99, 235, 0.2)',
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.3)'
            }}
          >
            <PlaylistPlayRoundedIcon sx={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#f8fafc', fontSize: { xs: '1.05rem', sm: '1.2rem' } }}>
              Selected Songs List
            </Typography>
            <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>
              {selectedSongs.length} {selectedSongs.length === 1 ? 'song' : 'songs'} selected for singing
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {selectedSongs.length > 0 && (
            <Button
              size="small"
              onClick={onClearAll}
              startIcon={<DeleteOutlineRoundedIcon sx={{ fontSize: '16px !important' }} />}
              sx={{
                color: '#f87171',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 700,
                fontSize: '0.75rem',
                px: 1.5,
                height: 32,
                '&:hover': {
                  backgroundColor: 'rgba(239, 68, 68, 0.2)',
                  borderColor: 'rgba(239, 68, 68, 0.4)'
                }
              }}
            >
              Clear All
            </Button>
          )}
          <IconButton
            onClick={onClose}
            sx={{
              color: '#94a3b8',
              '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)', color: '#f8fafc' }
            }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      {/* Main Selected Songs List Area with Even Spacing */}
      <DialogContent
        sx={{
          px: { xs: 2, sm: 3 },
          py: '24px !important',
          paddingTop: '24px !important',
          backgroundColor: '#0f172a',
          minHeight: 280,
          maxHeight: '65vh'
        }}
      >
        {selectedSongs.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              py: 8,
              textAlign: 'center'
            }}
          >
            <PlaylistPlayRoundedIcon sx={{ fontSize: 48, color: '#475569', mb: 1.5 }} />
            <Typography variant="subtitle1" sx={{ color: '#94a3b8', fontWeight: 700 }}>
              No songs selected yet
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748b', mt: 0.5, maxWidth: 360 }}>
              Turn on "Select Mode" on the homepage and check the songs you'd like to sing.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 1, pb: 1 }}>
            {selectedSongs.map((song, index) => {
              const lastSungText = formatDateLastSung(song.dateLastSung);
              const isDragging = draggedIndex === index;
              const isHovered = dragOverIndex === index && draggedIndex !== null && draggedIndex !== index;
              const isPushedDown = isHovered && draggedIndex < index;
              const isPushedUp = isHovered && draggedIndex > index;

              return (
                <Paper
                  key={song.songNumber}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  elevation={0}
                  onClick={() => onSongClick && onSongClick(song)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: { xs: 1.5, sm: 1.75 },
                    backgroundColor: isDragging ? '#1e293b' : isHovered ? '#253347' : '#1e293b',
                    border: '1px solid',
                    borderColor: isDragging ? '#64748b' : isHovered ? '#38bdf8' : '#334155',
                    borderRadius: 3,
                    cursor: 'grab',
                    opacity: isDragging ? 0.35 : 1,
                    transform: isPushedDown
                      ? 'translateY(12px)'
                      : isPushedUp
                      ? 'translateY(-12px)'
                      : isDragging
                      ? 'scale(0.98)'
                      : 'none',
                    boxShadow: isHovered
                      ? '0 12px 28px -4px rgba(56, 189, 248, 0.3)'
                      : 'none',
                    transition: 'transform 0.2s cubic-bezier(0.2, 0, 0, 1), background-color 0.15s ease, border-color 0.15s ease, opacity 0.15s ease, box-shadow 0.2s ease',
                    '&:hover': {
                      borderColor: isHovered ? '#38bdf8' : '#475569',
                      backgroundColor: isHovered ? '#253347' : '#273549'
                    },
                    '&:active': {
                      cursor: 'grabbing'
                    }
                  }}
                >
                  {/* Left: Drag Handle, Sequence Number & Song Info */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.25, sm: 2 }, minWidth: 0, flexGrow: 1 }}>
                    {/* Drag Gripper Icon */}
                    <Box sx={{ color: '#64748b', display: 'flex', alignItems: 'center', cursor: 'grab' }}>
                      <DragIndicatorRoundedIcon sx={{ fontSize: 20 }} />
                    </Box>

                    {/* Sequence Order Number Pill (1, 2, 3...) */}
                    <Box
                      sx={{
                        minWidth: 26,
                        height: 26,
                        borderRadius: 999,
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.8125rem',
                        fontWeight: 800,
                        color: '#38bdf8',
                        flexShrink: 0
                      }}
                    >
                      {index + 1}
                    </Box>

                    {/* Blue Song Number Badge */}
                    <Box
                      sx={{
                        minWidth: 44,
                        px: 1,
                        py: 0.5,
                        backgroundColor: '#2563eb',
                        color: '#ffffff',
                        borderRadius: 2,
                        fontWeight: 800,
                        fontSize: '0.85rem',
                        textAlign: 'center',
                        flexShrink: 0,
                        boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)'
                      }}
                    >
                      #{song.songNumber}
                    </Box>

                    {/* Title & Metadata Tags */}
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 700,
                          color: '#f8fafc',
                          fontSize: { xs: '0.9rem', sm: '1rem' },
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {song.title || song.songName}
                      </Typography>

                      {/* Performance Specs & Metadata Chips (No Language Chip) */}
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, alignItems: 'center', mt: 0.5 }}>
                        {/* Category Tag */}
                        {song.category && (
                          <Box
                            sx={{
                              backgroundColor: '#f3e8ff',
                              color: '#6b21a8',
                              px: 0.75,
                              py: 0.2,
                              borderRadius: '5px',
                              fontSize: '0.7rem',
                              fontWeight: 700
                            }}
                          >
                            {getCategoryDisplay(song.category)}
                          </Box>
                        )}

                        {/* Transpose / Key Tag */}
                        {song.transpose && String(song.transpose).trim() !== '' && (
                          <Box
                            sx={{
                              backgroundColor: 'rgba(16, 185, 129, 0.15)',
                              color: '#34d399',
                              border: '1px solid rgba(16, 185, 129, 0.3)',
                              px: 0.75,
                              py: 0.2,
                              borderRadius: '5px',
                              fontSize: '0.7rem',
                              fontWeight: 700
                            }}
                          >
                            Transpose: {song.transpose}
                          </Box>
                        )}

                        {/* Tempo Tag */}
                        {song.tempo && String(song.tempo).trim() !== '' && (
                          <Box
                            sx={{
                              backgroundColor: 'rgba(245, 158, 11, 0.15)',
                              color: '#fbbf24',
                              border: '1px solid rgba(245, 158, 11, 0.3)',
                              px: 0.75,
                              py: 0.2,
                              borderRadius: '5px',
                              fontSize: '0.7rem',
                              fontWeight: 700
                            }}
                          >
                            Tempo: {song.tempo} BPM
                          </Box>
                        )}

                        {/* Style Tag */}
                        {song.style && String(song.style).trim() !== '' && (
                          <Box
                            sx={{
                              backgroundColor: 'rgba(236, 72, 153, 0.15)',
                              color: '#f472b6',
                              border: '1px solid rgba(236, 72, 153, 0.3)',
                              px: 0.75,
                              py: 0.2,
                              borderRadius: '5px',
                              fontSize: '0.7rem',
                              fontWeight: 700
                            }}
                          >
                            Style: {song.style}
                          </Box>
                        )}

                        {/* Multipad Tag */}
                        {song.multipad && String(song.multipad).trim() !== '' && (
                          <Box
                            sx={{
                              backgroundColor: 'rgba(139, 92, 246, 0.15)',
                              color: '#c084fc',
                              border: '1px solid rgba(139, 92, 246, 0.3)',
                              px: 0.75,
                              py: 0.2,
                              borderRadius: '5px',
                              fontSize: '0.7rem',
                              fontWeight: 700
                            }}
                          >
                            MP: {song.multipad}
                          </Box>
                        )}

                        {/* Last Sung Tag */}
                        <Box
                          sx={{
                            backgroundColor: lastSungText ? '#e0f2fe' : 'rgba(255, 255, 255, 0.06)',
                            color: lastSungText ? '#0369a1' : '#94a3b8',
                            px: 0.75,
                            py: 0.2,
                            borderRadius: '5px',
                            fontSize: '0.7rem',
                            fontWeight: 700
                          }}
                        >
                          Last sung: {lastSungText || 'N/A'}
                        </Box>
                      </Box>
                    </Box>
                  </Box>

                  {/* Right: Reorder Buttons (▲ / ▼) & Remove Button */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      flexShrink: 0,
                      ml: 1
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Move Up Button */}
                    <Tooltip title="Move up">
                      <span>
                        <IconButton
                          size="small"
                          disabled={index === 0}
                          onClick={(e) => handleMoveUp(index, e)}
                          sx={{
                            color: '#94a3b8',
                            '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)', color: '#f8fafc' },
                            '&.Mui-disabled': { color: '#475569' },
                            p: 0.5
                          }}
                        >
                          <KeyboardArrowUpRoundedIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                      </span>
                    </Tooltip>

                    {/* Move Down Button */}
                    <Tooltip title="Move down">
                      <span>
                        <IconButton
                          size="small"
                          disabled={index === selectedSongs.length - 1}
                          onClick={(e) => handleMoveDown(index, e)}
                          sx={{
                            color: '#94a3b8',
                            '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)', color: '#f8fafc' },
                            '&.Mui-disabled': { color: '#475569' },
                            p: 0.5
                          }}
                        >
                          <KeyboardArrowDownRoundedIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                      </span>
                    </Tooltip>

                    {/* Remove from Setlist Button */}
                    <Tooltip title="Remove from list">
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveSong(song.songNumber);
                        }}
                        sx={{
                          color: '#94a3b8',
                          '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#f87171' },
                          p: 0.5,
                          ml: 0.5
                        }}
                      >
                        <DeleteOutlineRoundedIcon sx={{ fontSize: 19 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Paper>
              );
            })}
          </Box>
        )}
      </DialogContent>

      {/* Footer Instructions / Close Button */}
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          backgroundColor: '#1e293b',
          borderTop: '1px solid #334155',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600 }}>
          💡 Drag cards or use ▲ / ▼ arrows to arrange singing order for Sunday.
        </Typography>

        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            backgroundColor: '#2563eb',
            color: '#ffffff',
            fontWeight: 700,
            borderRadius: 2.5,
            px: 3,
            textTransform: 'none',
            '&:hover': { backgroundColor: '#1d4ed8' }
          }}
        >
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
}
