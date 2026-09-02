import { useState, useEffect, useCallback, useMemo, useDeferredValue } from 'react';
import { useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import { Container, Typography, CircularProgress, Box, Paper, Button, Menu, MenuItem, TablePagination, Chip } from '@mui/material';
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import FileDownloadRoundedIcon from '@mui/icons-material/FileDownloadRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import PlaylistPlayRoundedIcon from '@mui/icons-material/PlaylistPlayRounded';
import { apiClient } from '../apiClient';
import SongRow from '../components/SongRow';
import SongRowSkeleton from '../components/SongRowSkeleton';
import SongModal from '../components/SongModal';
import AddSongModal from '../components/AddSongModal';
import BulkImportModal from '../components/BulkImportModal';
import SetlistModal from '../components/SetlistModal';
import SearchAndSortBar from '../components/SearchAndSortBar';
import AppToast from '../components/common/AppToast';
import { getCategoryDisplay, getLanguageDisplay, extractErrorMessage, exportSongsToCSV } from '../utils/songUtils';

export default function HomePage() {
  const location = useLocation();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);

  // State for Sorting: 'number_asc' | 'date_unsung_first' | 'date_recent_first' | 'title_asc'
  const [sortBy, setSortBy] = useState('number_asc');

  // State for Client-Side Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // State for the Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSong, setSelectedSong] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBulkImportModalOpen, setIsBulkImportModalOpen] = useState(false);

  // State for Sunday Setlist / Song Selection Mode
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedSongs, setSelectedSongs] = useState([]); // List of song objects in selection order
  const [isSetlistModalOpen, setIsSetlistModalOpen] = useState(false);

  // Set of selected song IDs for O(1) row checkbox lookups
  const selectedSongNumbers = useMemo(() => new Set(selectedSongs.map(s => s.songNumber)), [selectedSongs]);

  // State for Omnibar Agent Execution, Semantic Results & Toast
  const [agentProcessing, setAgentProcessing] = useState(false);
  const [semanticResults, setSemanticResults] = useState(null); // { query: string, songs: Song[] }
  const [toast, setToast] = useState({ open: false, message: '', severity: 'info' });

  // Reset pagination to page 0 whenever search, sort, or semantic results change
  useEffect(() => {
    setPage(0);
  }, [deferredSearchQuery, sortBy, semanticResults]);

  const handleCloseToast = (event, reason) => {
    if (reason === 'clickaway') return;
    setToast(prev => ({ ...prev, open: false }));
  };

  // State for Add Song Dropdown Menu
  const [addMenuAnchorEl, setAddMenuAnchorEl] = useState(null);
  const isAddMenuOpen = Boolean(addMenuAnchorEl);

  const handleAddMenuClick = (event) => {
    setAddMenuAnchorEl(event.currentTarget);
  };

  const handleAddMenuClose = () => {
    setAddMenuAnchorEl(null);
  };

  // State for Summary Row Actions Dropdown Menu
  const [actionsMenuAnchorEl, setActionsMenuAnchorEl] = useState(null);
  const isActionsMenuOpen = Boolean(actionsMenuAnchorEl);

  const handleOpenActionsMenu = (event) => {
    setActionsMenuAnchorEl(event.currentTarget);
  };

  const handleCloseActionsMenu = () => {
    setActionsMenuAnchorEl(null);
  };

  const handleOpenSingleAdd = () => {
    handleAddMenuClose();
    setIsAddModalOpen(true);
  };

  const handleOpenBulkImport = () => {
    handleAddMenuClose();
    setIsBulkImportModalOpen(true);
  };

  // Re-usable function to fetch and refresh all songs
  const fetchAllSongs = useCallback(async () => {
    try {
      const response = await apiClient.get('/songs');
      const sortedSongs = response.data.sort((a, b) =>
        a.songNumber.localeCompare(b.songNumber, undefined, { numeric: true })
      );
      setSongs(sortedSongs);
    } catch (error) {
      console.error("Error fetching songs:", error);
      // Only show toast if not a 401 (401 is handled by interceptor)
      if (error.response?.status !== 401) {
        setToast({
          open: true,
          message: "Unable to reach the server. Please ensure the backend is running.",
          severity: 'error'
        });
      }
    }
  }, []);

  // Fetch songs on mount
  useEffect(() => {
    fetchAllSongs().finally(() => setLoading(false));
  }, [fetchAllSongs]);

  // Trigger toast if redirected from another page (e.g. login success)
  useEffect(() => {
    if (location.state?.toastMessage) {
      setToast({
        open: true,
        message: location.state.toastMessage,
        severity: location.state.toastSeverity || 'success'
      });
      // Clear location state so toast does not repeat
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  // Execute Agent Command when user presses 'Enter' in the Omnibar
  const executeAgentCommand = async (commandText) => {
    if (!commandText || !commandText.trim()) return;

    setAgentProcessing(true);

    try {
      const response = await apiClient.post('/agent', {
        command: commandText.trim()
      });

      const { type, message, songs: returnedSongs } = response.data || {};

      if (type === 'SEARCH_RESULTS') {
        // Handle RAG Semantic Search Results
        let matchingSongs = [];
        const rawList = returnedSongs || response.data?.actionResponse || [];

        if (Array.isArray(rawList)) {
          const songMap = new Map(songs.map(s => [s.songNumber, s]));
          if (rawList.length > 0 && typeof rawList[0] === 'string') {
            // Case A: Backend sent list of song numbers e.g. ["T50", "H12"] -> preserve vector similarity order!
            matchingSongs = rawList.map(num => songMap.get(num)).filter(Boolean);
          } else if (rawList.length > 0 && typeof rawList[0] === 'object') {
            // Case B: Backend sent list of song objects / maps -> lookup complete local entity
            matchingSongs = rawList.map(item => {
              const num = item.songNumber || item.id || item.docId;
              return songMap.get(num) || item;
            }).filter(Boolean);
          }
        }

        setSemanticResults({
          query: commandText.trim(),
          songs: matchingSongs
        });

        setToast({
          open: true,
          message: message || `Found ${matchingSongs.length} semantic matches!`,
          severity: 'info'
        });
      } else if (type === 'ACTION') {
        // Mutation command succeeded (e.g. date updated)
        setSemanticResults(null);
        setToast({
          open: true,
          message: message || response.data?.actionResponse || 'Action completed successfully!',
          severity: 'success'
        });

        // Refresh songs list to update UI state after DB updates
        await fetchAllSongs();
        setSearchQuery('');
      } else {
        // General conversational or message fallback
        setSemanticResults(null);
        setToast({
          open: true,
          message: message || response.data?.actionResponse || 'Command processed.',
          severity: 'info'
        });
      }
    } catch (error) {
      console.error("Agent execution failed:", error);
      const errorMessage = extractErrorMessage(error, "I couldn't process that command. Please try again.");

      setToast({
        open: true,
        message: errorMessage,
        severity: 'error'
      });
    } finally {
      setAgentProcessing(false);
    }
  };

  // Filter songs in memory with React Concurrent Mode (non-blocking, 0ms input lag)
  const filteredSongs = useMemo(() => {
    const query = deferredSearchQuery.toLowerCase().trim();
    if (!query) return songs;

    return songs.filter(song => {
      const titleMatch = (song.title || song.songName || '').toLowerCase().includes(query);
      const numberMatch = (song.songNumber || '').toLowerCase().includes(query);
      const oldBookMatch = (song.legacyOldBook || '').toLowerCase().includes(query) || (song.legacyOldBook ? `old book: #${song.legacyOldBook}`.toLowerCase().includes(query) : false);
      const fileNoMatch = (song.legacyFileNo || '').toLowerCase().includes(query) || (song.legacyFileNo ? `file: ${song.legacyFileNo}`.toLowerCase().includes(query) : false);
      const tagsMatch = (song.alternateSearchTags || '').toLowerCase().includes(query);
      const categoryMatch = getCategoryDisplay(song.category).toLowerCase().includes(query) || (song.category || '').toLowerCase().includes(query);
      const languageMatch = getLanguageDisplay(song.language).toLowerCase().includes(query) || (song.language || '').toLowerCase().includes(query);
      const styleMatch = (song.style || '').toLowerCase().includes(query);
      const lyricsMatch = (song.lyrics || '').toLowerCase().includes(query);
      return titleMatch || numberMatch || oldBookMatch || fileNoMatch || tagsMatch || categoryMatch || languageMatch || styleMatch || lyricsMatch;
    });
  }, [songs, deferredSearchQuery]);

  // Multi-criteria sorting: Song #, Unsung first, Recent first, Title, Style
  const sortedSongs = useMemo(() => {
    // If in Semantic RAG mode, preserve vector search ranking order!
    if (semanticResults) {
      return semanticResults.songs;
    }

    const list = [...filteredSongs];

    switch (sortBy) {
      case 'date_unsung_first':
        return list.sort((a, b) => {
          const dateA = a.dateLastSung ? new Date(a.dateLastSung).getTime() : -Infinity;
          const dateB = b.dateLastSung ? new Date(b.dateLastSung).getTime() : -Infinity;
          // Unsung (-Infinity) come first
          if (dateA === -Infinity && dateB === -Infinity) {
            return a.songNumber.localeCompare(b.songNumber, undefined, { numeric: true });
          }
          if (dateA === -Infinity) return -1;
          if (dateB === -Infinity) return 1;
          // Ascending by date (oldest dates first -> most recently sung last)
          if (dateA !== dateB) return dateA - dateB;
          return a.songNumber.localeCompare(b.songNumber, undefined, { numeric: true });
        });

      case 'date_recent_first':
        return list.sort((a, b) => {
          const dateA = a.dateLastSung ? new Date(a.dateLastSung).getTime() : -Infinity;
          const dateB = b.dateLastSung ? new Date(b.dateLastSung).getTime() : -Infinity;
          // Most recent first -> unsung last
          if (dateA === -Infinity && dateB === -Infinity) {
            return a.songNumber.localeCompare(b.songNumber, undefined, { numeric: true });
          }
          if (dateA === -Infinity) return 1;
          if (dateB === -Infinity) return -1;
          if (dateA !== dateB) return dateB - dateA;
          return a.songNumber.localeCompare(b.songNumber, undefined, { numeric: true });
        });

      case 'title_asc':
        return list.sort((a, b) => {
          const titleA = (a.title || a.songName || '').toLowerCase();
          const titleB = (b.title || b.songName || '').toLowerCase();
          return titleA.localeCompare(titleB);
        });

      case 'number_asc':
      default: {
        const query = deferredSearchQuery.toLowerCase().trim();
        if (!query) {
          return list.sort((a, b) =>
            a.songNumber.localeCompare(b.songNumber, undefined, { numeric: true })
          );
        }

        // Relevance priority when searching:
        // 0: Exact songNumber or legacyFileNo or legacyOldBook or alternateSearchTags match
        // 1: Title starts with search phrase
        // 2: Title contains search phrase
        // 3: Number/tags match
        // 4: Lyrics match
        const getRelevance = (song) => {
          const title = (song.title || song.songName || '').toLowerCase();
          const sNum = (song.songNumber || '').toLowerCase();
          const fNum = (song.legacyFileNo || '').toLowerCase();
          const oldNum = (song.legacyOldBook || '').toLowerCase();
          const altTag = (song.alternateSearchTags || '').toLowerCase();

          if (sNum === query || fNum === query || `f${fNum}` === query || oldNum === query || altTag === query) return 0;
          if (title.startsWith(query)) return 1;
          if (title.includes(query)) return 2;
          if (sNum.includes(query) || fNum.includes(query) || oldNum.includes(query) || altTag.includes(query)) return 3;
          return 4;
        };

        return list.sort((a, b) => {
          const relA = getRelevance(a);
          const relB = getRelevance(b);
          if (relA !== relB) return relA - relB;
          return a.songNumber.localeCompare(b.songNumber, undefined, { numeric: true });
        });
      }
    }
  }, [filteredSongs, sortBy, semanticResults, deferredSearchQuery]);

  // Client-side paginated subset of sorted songs
  const paginatedSongs = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedSongs.slice(start, start + rowsPerPage);
  }, [sortedSongs, page, rowsPerPage]);

  // Latest date when a song was last sung in the catalog
  const latestDateLastSung = useMemo(() => {
    if (!songs || songs.length === 0) return null;
    let latest = null;

    for (const song of songs) {
      if (song.dateLastSung && String(song.dateLastSung).trim()) {
        const parsed = dayjs(String(song.dateLastSung).trim(), ['YYYY-MM-DD', 'DD-MM-YYYY', 'DD/MM/YYYY']);
        if (parsed.isValid()) {
          if (!latest || parsed.isAfter(latest)) {
            latest = parsed;
          }
        }
      }
    }
    return latest;
  }, [songs]);

  // Stable click handlers
  const handleSongClick = useCallback((song) => {
    setSelectedSong(song);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  // Callback when a song is edited inside the modal (handles songNumber changes & re-sorting)
  const handleSongUpdate = useCallback((updatedSong, oldSongNumber) => {
    const targetId = oldSongNumber || updatedSong.songNumber;
    setSongs(prevSongs => {
      const updated = prevSongs.map(song =>
        song.songNumber === targetId ? { ...song, ...updatedSong } : song
      );
      return updated.sort((a, b) =>
        a.songNumber.localeCompare(b.songNumber, undefined, { numeric: true })
      );
    });
    setSelectedSongs(prev =>
      prev.map(song =>
        song.songNumber === targetId ? { ...song, ...updatedSong } : song
      )
    );
    setSelectedSong(prev => ({ ...prev, ...updatedSong }));
  }, []);

  const handleNewSongAdded = useCallback((newSongOrSongs) => {
    const newItems = Array.isArray(newSongOrSongs) ? newSongOrSongs : [newSongOrSongs];
    setSongs(prevSongs => {
      const updated = [...prevSongs, ...newItems];
      return updated.sort((a, b) =>
        (a.songNumber || '').localeCompare(b.songNumber || '', undefined, { numeric: true })
      );
    });
  }, []);

  const handleExportCSV = useCallback(() => {
    if (!songs || songs.length === 0) {
      setToast({ open: true, message: 'No songs available to export.', severity: 'info' });
      return;
    }
    const success = exportSongsToCSV(songs, 'CAG_Songbook_All');
    if (success) {
      setToast({
        open: true,
        message: `Exported all ${songs.length} songs to CSV!`,
        severity: 'success'
      });
    }
  }, [songs]);

  // Selection Mode & Setlist Handlers
  const handleToggleSelectSong = useCallback((song) => {
    setSelectedSongs(prev => {
      const exists = prev.some(s => s.songNumber === song.songNumber);
      if (exists) {
        return prev.filter(s => s.songNumber !== song.songNumber);
      } else {
        return [...prev, song];
      }
    });
  }, []);

  const handleReorderSelectedSongs = useCallback((newOrder) => {
    setSelectedSongs(newOrder);
  }, []);

  const handleRemoveSelectedSong = useCallback((songNumber) => {
    setSelectedSongs(prev => prev.filter(s => s.songNumber !== songNumber));
  }, []);

  const handleClearSelectedSongs = useCallback(() => {
    setSelectedSongs([]);
  }, []);

  return (
    <Container maxWidth="md" sx={{ pt: 4, pb: 10, px: { xs: 2, sm: 3 } }}>
      {/* Header Area */}
      <Box sx={{ textAlign: 'center', mb: 3 }}>
        <Typography
          variant="h3"
          component="h1"
          sx={{
            color: '#ffffff',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: 1.5,
            fontSize: { xs: '2rem', sm: '2.75rem' }
          }}
        >
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
            <MusicNoteRoundedIcon sx={{ fontSize: { xs: 32, sm: 40 }, color: '#60a5fa' }} />
            <span>CAG Song Tracker</span>
          </Box>
          {!loading && songs.length > 0 && (
            <Box
              component="span"
              sx={{
                fontSize: { xs: '0.85rem', sm: '0.95rem' },
                fontWeight: 700,
                color: '#93c5fd',
                backgroundColor: 'rgba(37, 99, 235, 0.18)',
                border: '1px solid rgba(59, 130, 246, 0.35)',
                borderRadius: '999px',
                px: 1.5,
                py: 0.25,
                display: 'inline-flex',
                alignItems: 'center',
                boxShadow: '0 2px 10px rgba(37, 99, 235, 0.15)',
                letterSpacing: '0.02em'
              }}
            >
              {sortedSongs.length !== songs.length ? `${sortedSongs.length} of ${songs.length}` : songs.length}
            </Box>
          )}
        </Typography>
      </Box>

      {/* Action Row: Add Song Button, Omnibar Search & Sort Button */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3.5, gap: 1.5, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
        <Box>
          <Button
            variant="contained"
            onClick={handleAddMenuClick}
            startIcon={<AddRoundedIcon />}
            endIcon={<KeyboardArrowDownRoundedIcon />}
            sx={{
              borderRadius: 2.5,
              px: { xs: 2, sm: 2.75 },
              height: 48,
              fontWeight: 700,
              textTransform: 'none',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              boxShadow: '0 8px 32px -4px rgba(37, 99, 235, 0.25)',
              whiteSpace: 'nowrap',
              '&:hover': {
                backgroundColor: '#1d4ed8'
              }
            }}
          >
            Add Song
          </Button>
          <Menu
            anchorEl={addMenuAnchorEl}
            open={isAddMenuOpen}
            onClose={handleAddMenuClose}
            disableRestoreFocus
            transformOrigin={{ horizontal: 'left', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
            slotProps={{
              paper: {
                sx: {
                  mt: 1,
                  backgroundColor: '#1e293b',
                  color: '#f8fafc',
                  borderRadius: 2,
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                  minWidth: 190,
                  border: '1px solid #334155'
                }
              }
            }}
          >
            <MenuItem onClick={handleOpenSingleAdd} sx={{ py: 1.5, '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)' } }}>
              Add Single Song
            </MenuItem>
            <MenuItem onClick={handleOpenBulkImport} sx={{ py: 1.5, '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)' } }}>
              Bulk Import (AI)
            </MenuItem>
          </Menu>
        </Box>

        {/* Omnibar Search, AI Commands & Sort Controls */}
        <SearchAndSortBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          agentProcessing={agentProcessing}
          executeAgentCommand={executeAgentCommand}
          sortBy={sortBy}
          setSortBy={setSortBy}
          sortedSongs={sortedSongs}
          handleSongClick={handleSongClick}
          semanticResults={semanticResults}
          setSemanticResults={setSemanticResults}
        />
      </Box>

      {/* Top Subtle Batch & Songs Count Indicator */}
      {!loading && sortedSongs.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr auto 1fr' },
            alignItems: 'center',
            gap: 1,
            px: 1,
            mb: 2,
            mt: -1
          }}
        >
          {/* Left: Showing count */}
          <Box sx={{ justifySelf: { xs: 'center', sm: 'start' } }}>
            <Typography
              variant="caption"
              sx={{
                color: '#94a3b8',
                fontWeight: 600,
                fontSize: '0.8125rem',
                letterSpacing: '0.01em'
              }}
            >
              Showing <strong style={{ color: '#f8fafc' }}>{page * rowsPerPage + 1}–{Math.min((page + 1) * rowsPerPage, sortedSongs.length)}</strong> of <strong style={{ color: '#f8fafc' }}>{sortedSongs.length}</strong> songs
            </Typography>
          </Box>

          {/* Middle: Dead-Centered Latest Date Last Sung Chip */}
          <Box sx={{ justifySelf: 'center' }}>
            {latestDateLastSung && (
              <Chip
                icon={<HistoryRoundedIcon sx={{ fontSize: '15px !important', color: '#38bdf8 !important' }} />}
                label={`Last Modified On: ${latestDateLastSung.format('D MMM YYYY')}`}
                size="small"
                sx={{
                  backgroundColor: 'rgba(56, 189, 248, 0.1)',
                  color: '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.28)',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  height: '24px',
                  px: 0.5
                }}
              />
            )}
          </Box>

          {/* Right: Actions Dropdown Menu & Page Counter */}
          <Box sx={{ justifySelf: { xs: 'center', sm: 'end' }, display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Actions Dropdown Button */}
            <Button
              size="small"
              onClick={handleOpenActionsMenu}
              endIcon={<KeyboardArrowDownRoundedIcon sx={{ fontSize: '15px !important' }} />}
              sx={{
                color: isSelectMode ? '#38bdf8' : '#94a3b8',
                backgroundColor: isSelectMode ? 'rgba(56, 189, 248, 0.15)' : '#1e293b',
                border: '1px solid',
                borderColor: isSelectMode ? 'rgba(56, 189, 248, 0.4)' : '#334155',
                borderRadius: 999,
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'none',
                py: 0.25,
                px: 1.5,
                height: '24px',
                minWidth: 'auto',
                lineHeight: 1,
                transition: 'all 0.15s ease',
                '&:hover': {
                  backgroundColor: isSelectMode ? 'rgba(56, 189, 248, 0.25)' : '#334155',
                  color: '#f8fafc',
                  borderColor: isSelectMode ? '#38bdf8' : '#475569'
                }
              }}
            >
              {isSelectMode ? 'Selecting Songs' : 'Actions'}
            </Button>

            <Menu
              anchorEl={actionsMenuAnchorEl}
              open={isActionsMenuOpen}
              onClose={handleCloseActionsMenu}
              disableRestoreFocus
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              slotProps={{
                paper: {
                  sx: {
                    mt: 0.75,
                    backgroundColor: '#1e293b',
                    color: '#f8fafc',
                    borderRadius: 2.5,
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.6)',
                    minWidth: 175,
                    border: '1px solid #334155',
                    p: 0.5
                  }
                }
              }}
            >
              <MenuItem
                onClick={() => {
                  handleCloseActionsMenu();
                  setIsSelectMode(prev => !prev);
                }}
                sx={{
                  py: 1,
                  px: 1.5,
                  borderRadius: 1.5,
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  color: isSelectMode ? '#38bdf8' : '#f8fafc',
                  '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)' }
                }}
              >
                {isSelectMode ? (
                  <>
                    <CheckCircleRoundedIcon sx={{ fontSize: 18, color: '#38bdf8' }} />
                    <span>Exit Select Mode</span>
                  </>
                ) : (
                  <>
                    <CheckCircleOutlineRoundedIcon sx={{ fontSize: 18, color: '#94a3b8' }} />
                    <span>Select Songs</span>
                  </>
                )}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  handleCloseActionsMenu();
                  handleExportCSV();
                }}
                sx={{
                  py: 1,
                  px: 1.5,
                  borderRadius: 1.5,
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  color: '#f8fafc',
                  '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)' }
                }}
              >
                <FileDownloadRoundedIcon sx={{ fontSize: 18, color: '#94a3b8' }} />
                <span>Export to CSV</span>
              </MenuItem>
            </Menu>

            {Math.ceil(sortedSongs.length / rowsPerPage) > 1 && (
              <Typography
                variant="caption"
                sx={{
                  color: '#94a3b8',
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  backgroundColor: '#1e293b',
                  px: 1.25,
                  py: 0.25,
                  borderRadius: 999,
                  border: '1px solid #334155',
                  height: '24px',
                  display: 'inline-flex',
                  alignItems: 'center'
                }}
              >
                Page {page + 1} of {Math.ceil(sortedSongs.length / rowsPerPage)}
              </Typography>
            )}
          </Box>
        </Box>
      )}

      {/* Main Content Area - Spotify-style List View */}
      {loading ? (
        <Box sx={{ width: '100%', mt: 1 }}>
          {Array.from({ length: 8 }).map((_, idx) => (
            <SongRowSkeleton key={idx} index={idx + 1} />
          ))}
        </Box>
      ) : (semanticResults ? semanticResults.songs : filteredSongs).length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 6, px: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {deferredSearchQuery.trim() ? (
            <Paper
              elevation={0}
              sx={{
                p: 3,
                maxWidth: 520,
                width: '100%',
                borderRadius: 3,
                backgroundColor: '#1e293b',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.4), 0 0 20px rgba(139, 92, 246, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#f8fafc' }}>
                  No Direct Matches Found
                </Typography>
              </Box>

              <Typography variant="body2" sx={{ color: '#94a3b8', textAlign: 'center' }}>
                No songs matched <strong style={{ color: '#f8fafc' }}>"{deferredSearchQuery}"</strong> in your song list.
              </Typography>

              <Button
                variant="outlined"
                onClick={() => executeAgentCommand(searchQuery || deferredSearchQuery)}
                disabled={agentProcessing}
                startIcon={<AutoAwesomeRoundedIcon sx={{ color: agentProcessing ? '#a78bfa' : '#8b5cf6' }} />}
                sx={{
                  mt: 0.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  borderColor: '#8b5cf6 !important',
                  color: '#f8fafc !important',
                  backgroundColor: 'rgba(139, 92, 246, 0.12) !important',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  px: 2.5,
                  py: 1,
                  cursor: agentProcessing ? 'not-allowed !important' : 'pointer',
                  '&.Mui-disabled': {
                    color: '#f8fafc !important',
                    WebkitTextFillColor: '#f8fafc !important',
                    borderColor: 'rgba(139, 92, 246, 0.4) !important',
                    backgroundColor: 'rgba(139, 92, 246, 0.08) !important',
                    cursor: 'not-allowed !important',
                    '& .MuiBox-root': {
                      color: '#a78bfa !important',
                      WebkitTextFillColor: '#a78bfa !important',
                      borderColor: '#475569 !important'
                    }
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(139, 92, 246, 0.22) !important',
                    borderColor: '#a78bfa !important'
                  }
                }}
              >
                {agentProcessing ? 'Agent is thinking...' : (
                  <>
                    Press <Box component="kbd" sx={{ px: 0.75, py: 0.2, mx: 0.75, bgcolor: '#0f172a', border: '1px solid #334155', borderRadius: 1, fontSize: '0.75rem', color: '#8b5cf6', fontFamily: 'monospace' }}>Enter ↵</Box> or click to run with AI
                  </>
                )}
              </Button>
            </Paper>
          ) : (
            <Typography variant="h6" sx={{ color: '#94a3b8', fontWeight: 600 }}>
              No songs available in your catalog yet.
            </Typography>
          )}
        </Box>
      ) : (
        <Box sx={{ width: '100%' }}>
          {/* Active Semantic Search Filter Banner */}
          {semanticResults && (
            <Paper
              elevation={0}
              sx={{
                mb: 2.5,
                p: 2,
                borderRadius: 2.5,
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1.5
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <AutoAwesomeRoundedIcon sx={{ color: '#a78bfa', fontSize: 22 }} />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#f8fafc' }}>
                    Semantic Search Results ({semanticResults.songs.length})
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                    Showing AI-ranked matches for <strong style={{ color: '#e2e8f0' }}>"{semanticResults.query}"</strong>
                  </Typography>
                </Box>
              </Box>
              <Button
                size="small"
                onClick={() => {
                  setSemanticResults(null);
                  setSearchQuery('');
                }}
                startIcon={<CloseRoundedIcon sx={{ fontSize: 16 }} />}
                sx={{
                  color: '#cbd5e1',
                  textTransform: 'none',
                  fontSize: '0.8125rem',
                  borderRadius: 2,
                  border: '1px solid #334155',
                  backgroundColor: '#1e293b',
                  px: 1.5,
                  '&:hover': {
                    backgroundColor: '#334155',
                    color: '#ffffff'
                  }
                }}
              >
                Clear AI Filter
              </Button>
            </Paper>
          )}

          {paginatedSongs.map((song, index) => (
            <SongRow
              key={song.songNumber}
              song={song}
              onClick={handleSongClick}
              highlightQuery={semanticResults ? '' : deferredSearchQuery}
              serialNumber={page * rowsPerPage + index + 1}
              isSelectMode={isSelectMode}
              isSelected={selectedSongNumbers.has(song.songNumber)}
              onToggleSelect={handleToggleSelectSong}
            />
          ))}

          {/* Compact Centered Table Pagination Pill */}
          {sortedSongs.length > 0 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3, mb: 5 }}>
              <Paper
                elevation={0}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  borderRadius: 999, // Pill shape
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  boxShadow: '0 8px 24px -4px rgba(0, 0, 0, 0.45)',
                  overflow: 'hidden'
                }}
              >
                <TablePagination
                  component="div"
                  count={sortedSongs.length}
                  page={page}
                  onPageChange={(e, newPage) => {
                    setPage(newPage);
                    // Timeout ensures React finishes DOM update before smooth scrolling to top
                    setTimeout(() => {
                      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                      document.documentElement.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                      document.body.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                    }, 30);
                  }}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10));
                    setPage(0);
                    setTimeout(() => {
                      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                      document.documentElement.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                      document.body.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                    }, 30);
                  }}
                  rowsPerPageOptions={[10, 25, 50, 100]}
                  labelRowsPerPage="Songs per page:"
                  slotProps={{
                    select: {
                      MenuProps: {
                        PaperProps: {
                          sx: {
                            backgroundColor: '#0f172a !important',
                            backgroundImage: 'none !important',
                            color: '#f8fafc !important',
                            border: '1px solid #334155 !important',
                            borderRadius: '12px !important',
                            boxShadow: '0 20px 35px -5px rgba(0, 0, 0, 0.7) !important',
                            p: 0.5,
                            '& .MuiMenuItem-root': {
                              fontSize: '0.85rem',
                              fontWeight: 600,
                              color: '#cbd5e1',
                              borderRadius: '8px',
                              py: 0.75,
                              my: 0.25,
                              transition: 'all 0.15s ease',
                              '&:hover': {
                                backgroundColor: '#1e293b !important',
                                color: '#ffffff !important'
                              },
                              '&.Mui-selected': {
                                backgroundColor: '#2563eb !important',
                                color: '#ffffff !important',
                                fontWeight: 700,
                                '&:hover': {
                                  backgroundColor: '#1d4ed8 !important'
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }}
                  sx={{
                    color: '#94a3b8',
                    border: 'none',
                    '& .MuiTablePagination-toolbar': {
                      minHeight: '42px',
                      height: '42px',
                      px: 2,
                      py: 0,
                      gap: 1
                    },
                    '& .MuiTablePagination-spacer': {
                      display: 'none' // Removes the wide blank space to make the pill hug its content
                    },
                    '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: '#94a3b8',
                      m: 0
                    },
                    '& .MuiTablePagination-select': {
                      color: '#f8fafc',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      py: 0.5
                    },
                    '& .MuiTablePagination-selectIcon': {
                      color: '#94a3b8'
                    },
                    '& .MuiIconButton-root': {
                      color: '#f8fafc',
                      p: 0.75,
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.08)'
                      },
                      '&.Mui-disabled': {
                        color: '#475569'
                      }
                    }
                  }}
                />
              </Paper>
            </Box>
          )}
        </Box>
      )}

      {/* Floating Bottom Action Dock for Selected Songs */}
      {(isSelectMode || selectedSongs.length > 0) && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1100,
            width: 'auto',
            maxWidth: '92vw'
          }}
        >
          <Paper
            elevation={8}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 1, sm: 1.75 },
              py: 1,
              px: { xs: 1.5, sm: 2.25 },
              borderRadius: 999,
              backgroundColor: 'rgba(15, 23, 42, 0.95)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              boxShadow: '0 20px 40px -8px rgba(0, 0, 0, 0.7), 0 0 25px rgba(56, 189, 248, 0.2)'
            }}
          >
            {/* Selected Count Indicator */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 26,
                  height: 26,
                  borderRadius: 999,
                  backgroundColor: selectedSongs.length > 0 ? '#0284c7' : '#334155',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: 800
                }}
              >
                {selectedSongs.length}
              </Box>
              <Typography
                variant="body2"
                sx={{
                  color: '#f8fafc',
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                  display: { xs: 'none', sm: 'inline' }
                }}
              >
                selected
              </Typography>
            </Box>

            {/* View Selected Songs List Button */}
            <Button
              variant="contained"
              size="small"
              onClick={() => setIsSetlistModalOpen(true)}
              startIcon={<PlaylistPlayRoundedIcon sx={{ fontSize: '18px !important' }} />}
              sx={{
                backgroundColor: '#2563eb',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.8125rem',
                borderRadius: 999,
                textTransform: 'none',
                px: { xs: 1.5, sm: 2 },
                height: 34,
                boxShadow: '0 4px 15px rgba(37, 99, 235, 0.35)',
                '&:hover': {
                  backgroundColor: '#1d4ed8'
                }
              }}
            >
              View Selected
            </Button>

            {/* Clear button */}
            {selectedSongs.length > 0 && (
              <Button
                size="small"
                onClick={handleClearSelectedSongs}
                sx={{
                  color: '#94a3b8',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'none',
                  minWidth: 'auto',
                  px: 1,
                  '&:hover': { color: '#f87171' }
                }}
              >
                Clear
              </Button>
            )}

            {/* Exit Select Mode */}
            {isSelectMode && (
              <Button
                size="small"
                onClick={() => setIsSelectMode(false)}
                sx={{
                  color: '#38bdf8',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'none',
                  minWidth: 'auto',
                  px: 1,
                  '&:hover': { color: '#7dd3fc' }
                }}
              >
                Done
              </Button>
            )}
          </Paper>
        </Box>
      )}

      {/* Sunday Selected Songs / Setlist Modal */}
      <SetlistModal
        open={isSetlistModalOpen}
        onClose={() => setIsSetlistModalOpen(false)}
        selectedSongs={selectedSongs}
        onReorder={handleReorderSelectedSongs}
        onRemoveSong={handleRemoveSelectedSong}
        onClearAll={handleClearSelectedSongs}
        onSongClick={handleSongClick}
      />

      <SongModal
        open={isModalOpen}
        onClose={handleCloseModal}
        selectedSong={selectedSong}
        onSongUpdate={handleSongUpdate}
      />
      <AddSongModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSongAdded={handleNewSongAdded}
      />

      {/* AI Bulk Import Modal */}
      <BulkImportModal
        open={isBulkImportModalOpen}
        onClose={() => setIsBulkImportModalOpen(false)}
        onSongsAdded={handleNewSongAdded}
      />

      {/* Global Toast Notification */}
      <AppToast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={handleCloseToast}
        autoHideDuration={4500}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Container>
  );
}
