import { useState, memo } from 'react';
import { Paper, Box, InputBase, Button, Menu, MenuItem, CircularProgress } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import SortRoundedIcon from '@mui/icons-material/SortRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { SORT_LABELS } from '../utils/songConstants';

/**
 * Reusable Omnibar Search and Sort Dropdown Component for HomePage.
 */
const SearchAndSortBar = memo(function SearchAndSortBar({
  searchQuery,
  setSearchQuery,
  agentProcessing,
  executeAgentCommand,
  sortBy,
  setSortBy,
  sortedSongs,
  handleSongClick,
  semanticResults,
  setSemanticResults
}) {
  const [sortMenuAnchorEl, setSortMenuAnchorEl] = useState(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const trimmed = searchQuery.trim();
      if (!trimmed) return;

      const isActionCommand = (q) => {
        const lower = q.toLowerCase();
        return (
          lower.startsWith('update') ||
          lower.startsWith('mark') ||
          lower.startsWith('set') ||
          lower.startsWith('change') ||
          lower.startsWith('edit') ||
          lower.startsWith('undo') ||
          lower.startsWith('revert') ||
          lower.startsWith('cancel') ||
          lower.includes('to today') ||
          lower.includes('as sung') ||
          lower.includes('last sung')
        );
      };

      // If it's an action command or no direct keyword hits exist -> send to AI Agent
      if (isActionCommand(trimmed) || sortedSongs.length === 0) {
        executeAgentCommand(trimmed);
      }
      // If direct matches exist -> instantly open the top matching song
      else if (sortedSongs.length > 0) {
        handleSongClick(sortedSongs[0]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setSearchQuery('');
      if (semanticResults) setSemanticResults(null);
    }
  };

  return (
    <>
      {/* Omnibar Search & Command Input */}
      <Paper
        elevation={0}
        sx={{
          flexGrow: 1,
          px: 2,
          height: 48,
          display: 'flex',
          alignItems: 'center',
          borderRadius: '50px',
          border: agentProcessing ? '1px solid #8b5cf6' : '1px solid #334155',
          backgroundColor: '#1e293b',
          boxShadow: agentProcessing ? '0 8px 32px -4px rgba(139, 92, 246, 0.45)' : '0 8px 24px -4px rgba(0, 0, 0, 0.5)',
          transition: 'all 0.25s ease-in-out',
          cursor: agentProcessing ? 'not-allowed' : 'default',
          '&:hover, &:focus-within': {
            borderColor: agentProcessing ? '#8b5cf6' : '#1d4ed8',
            backgroundColor: '#1e293b',
            boxShadow: agentProcessing ? '0 8px 32px -4px rgba(139, 92, 246, 0.45)' : '0 8px 32px -4px rgba(37, 99, 235, 0.25)'
          }
        }}
      >
        {agentProcessing ? (
          <CircularProgress size={20} sx={{ color: '#8b5cf6', mr: 1.25, flexShrink: 0 }} />
        ) : (
          <SearchRoundedIcon sx={{ color: '#94a3b8', mr: 1.25, fontSize: 22, flexShrink: 0 }} />
        )}
        <InputBase
          fullWidth
          placeholder={agentProcessing ? "Agent is thinking..." : "Search songs or type a command (e.g. 'Update F12 to today')..."}
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (semanticResults) setSemanticResults(null);
          }}
          disabled={agentProcessing}
          onKeyDown={handleKeyDown}
          sx={{
            fontSize: '0.95rem',
            color: '#f8fafc !important',
            fontFamily: 'inherit',
            cursor: agentProcessing ? 'not-allowed' : 'text',
            '&.Mui-disabled': {
              color: '#f8fafc !important',
              WebkitTextFillColor: '#f8fafc !important',
              cursor: 'not-allowed'
            },
            '& .MuiInputBase-input.Mui-disabled': {
              color: '#f8fafc !important',
              WebkitTextFillColor: '#f8fafc !important',
              cursor: 'not-allowed'
            },
            '& input::placeholder': {
              color: agentProcessing ? '#a78bfa' : '#64748b',
              opacity: 1,
            }
          }}
        />
        {searchQuery.trim() && !agentProcessing && (
          <AutoAwesomeRoundedIcon
            titleAccess={sortedSongs.length === 0 ? "Press Enter to search with AI" : "Press Enter to open matching song"}
            sx={{ color: '#8b5cf6', ml: 1, fontSize: 18, flexShrink: 0, opacity: 0.8 }}
          />
        )}
      </Paper>

      {/* Sort Controls Button & Popover Menu */}
      <Box>
        <Button
          variant="outlined"
          onClick={(e) => setSortMenuAnchorEl(e.currentTarget)}
          startIcon={<SortRoundedIcon sx={{ color: '#94a3b8' }} />}
          endIcon={<KeyboardArrowDownRoundedIcon sx={{ fontSize: 18, color: '#94a3b8' }} />}
          sx={{
            borderRadius: 2.5,
            px: { xs: 1.5, sm: 2 },
            height: 48,
            fontWeight: 600,
            fontSize: '0.875rem',
            textTransform: 'none',
            borderColor: '#334155',
            backgroundColor: '#1e293b',
            color: '#f8fafc',
            whiteSpace: 'nowrap',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            '&:hover': {
              borderColor: '#60a5fa',
              backgroundColor: '#334155'
            }
          }}
        >
          Sort: <Box component="span" sx={{ color: '#60a5fa', ml: 0.75 }}>{SORT_LABELS[sortBy]}</Box>
        </Button>
        <Menu
          anchorEl={sortMenuAnchorEl}
          open={Boolean(sortMenuAnchorEl)}
          onClose={() => setSortMenuAnchorEl(null)}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          slotProps={{
            paper: {
              sx: {
                mt: 1,
                backgroundColor: '#1e293b',
                color: '#f8fafc',
                borderRadius: 2.5,
                boxShadow: '0 15px 30px -5px rgba(0, 0, 0, 0.6)',
                minWidth: 230,
                border: '1px solid #334155',
                p: 0.5
              }
            }
          }}
        >
          <MenuItem
            selected={sortBy === 'number_asc'}
            onClick={() => { setSortBy('number_asc'); setSortMenuAnchorEl(null); }}
            sx={{ py: 1.25, borderRadius: 1.5, fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', '&.Mui-selected': { bgcolor: 'rgba(96, 165, 250, 0.15)', color: '#60a5fa', fontWeight: 700 } }}
          >
            Song Number (Default)
            {sortBy === 'number_asc' && <CheckRoundedIcon sx={{ fontSize: 18 }} />}
          </MenuItem>
          <MenuItem
            selected={sortBy === 'date_unsung_first'}
            onClick={() => { setSortBy('date_unsung_first'); setSortMenuAnchorEl(null); }}
            sx={{ py: 1.25, borderRadius: 1.5, fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', '&.Mui-selected': { bgcolor: 'rgba(96, 165, 250, 0.15)', color: '#60a5fa', fontWeight: 700 } }}
          >
            Date (Unsung first)
            {sortBy === 'date_unsung_first' && <CheckRoundedIcon sx={{ fontSize: 18 }} />}
          </MenuItem>
          <MenuItem
            selected={sortBy === 'date_recent_first'}
            onClick={() => { setSortBy('date_recent_first'); setSortMenuAnchorEl(null); }}
            sx={{ py: 1.25, borderRadius: 1.5, fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', '&.Mui-selected': { bgcolor: 'rgba(96, 165, 250, 0.15)', color: '#60a5fa', fontWeight: 700 } }}
          >
            Date (Recent first)
            {sortBy === 'date_recent_first' && <CheckRoundedIcon sx={{ fontSize: 18 }} />}
          </MenuItem>
          <MenuItem
            selected={sortBy === 'title_asc'}
            onClick={() => { setSortBy('title_asc'); setSortMenuAnchorEl(null); }}
            sx={{ py: 1.25, borderRadius: 1.5, fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', '&.Mui-selected': { bgcolor: 'rgba(96, 165, 250, 0.15)', color: '#60a5fa', fontWeight: 700 } }}
          >
            Title (A–Z)
            {sortBy === 'title_asc' && <CheckRoundedIcon sx={{ fontSize: 18 }} />}
          </MenuItem>
        </Menu>
      </Box>
    </>
  );
});

export default SearchAndSortBar;
