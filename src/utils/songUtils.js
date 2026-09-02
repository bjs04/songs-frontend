const categoryMap = {
  'P': 'Praise',
  'W': 'Worship',
  'OTH': 'Other',
  'XMAS': 'XMAS',
  'MARRIG': 'Marriage',
  'MARRIAGE': 'Marriage',
  'MARIG': 'Marriage',
  'LT': "Lord's Table",
  'OFF': "Offering",
  'GF': 'Good Friday'
};

const languageMap = {
  'E': 'English',
  'H': 'Hindi',
  'T': 'Telugu',
  'O': 'Other'
};

const languageStyleMap = {
  'E': { bg: '#dcfce7', color: '#15803d' }, // English: Soft Emerald Mint Green
  'H': { bg: '#ffedd5', color: '#c2410c' }, // Hindi: Soft Warm Amber Orange
  'T': { bg: '#e0e7ff', color: '#3730a3' }, // Telugu: Soft Royal Indigo
  'O': { bg: '#f1f5f9', color: '#475569' }  // Other: Soft Neutral Slate
};

export function getCategoryDisplay(rawCategory) {
  if (!rawCategory) return '';
  return rawCategory
    .split(',')
    .map(code => {
      const trimmed = code.trim();
      const upper = trimmed.toUpperCase();
      return categoryMap[upper] || trimmed;
    })
    .join(', ');
}

export function getLanguageDisplay(rawLanguage) {
  if (!rawLanguage) return '';
  const trimmed = rawLanguage.trim();
  const upper = trimmed.toUpperCase();
  return languageMap[upper] || trimmed;
}

export function getLanguageChipStyle(rawLanguage) {
  if (!rawLanguage) return { bg: '#f1f5f9', color: '#475569' };
  const trimmed = rawLanguage.trim().toUpperCase();
  return languageStyleMap[trimmed] || { bg: '#f1f5f9', color: '#475569' };
}

export function formatDateLastSung(rawDate) {
  if (!rawDate || rawDate.trim() === '' || rawDate === 'N/A') return null;
  const parts = rawDate.split('-');
  if (parts.length === 3) {
    const year = parts[0];
    const monthIndex = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (!isNaN(monthIndex) && monthNames[monthIndex] && !isNaN(day)) {
      return `${day} ${monthNames[monthIndex]} ${year}`;
    }
  }
  return rawDate;
}

export function getMatchingLyricsSnippet(lyrics, query, maxLen = 95) {
  if (!lyrics || !query || !query.trim()) return null;
  const cleanQuery = query.trim().toLowerCase();
  const lower = lyrics.toLowerCase();

  // 1. Prioritize finding the exact full search phrase in lyrics
  let matchIdx = lower.indexOf(cleanQuery);
  let matchLength = cleanQuery.length;

  // 2. If full phrase not found, find the longest/most significant matching term (> 2 chars)
  if (matchIdx === -1) {
    const terms = cleanQuery.split(/\s+/).filter(t => t.length > 2);
    for (const term of terms) {
      const idx = lower.indexOf(term);
      if (idx !== -1 && (matchIdx === -1 || idx < matchIdx)) {
        matchIdx = idx;
        matchLength = term.length;
      }
    }
  }

  if (matchIdx === -1) return null;

  const start = Math.max(0, matchIdx - 20);
  const end = Math.min(lyrics.length, matchIdx + matchLength + maxLen);
  let snippet = lyrics.slice(start, end).replace(/\r?\n|\r/g, ' ');
  if (start > 0) snippet = '...' + snippet;
  if (end < lyrics.length) snippet = snippet + '...';
  return snippet;
}

import dayjs from 'dayjs';

/**
 * Robustly parses various date string formats into a valid dayjs object for DatePickers.
 */
export function parseDateToDayjs(dateStr) {
  if (!dateStr || dateStr.trim() === '' || dateStr === 'N/A') return null;
  const trimmed = dateStr.trim();

  // Format 1: "YYYY-MM-DD"
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const d = dayjs(trimmed, 'YYYY-MM-DD');
    return d.isValid() ? d : null;
  }

  // Format 2: "DD/MM/YYYY" or "DD-MM-YYYY"
  if (/^\d{2}[/-]\d{2}[/-]\d{4}$/.test(trimmed)) {
    const clean = trimmed.replace(/-/g, '/');
    const d = dayjs(clean, 'DD/MM/YYYY');
    return d.isValid() ? d : null;
  }

  // Fallback default parser
  const fallback = dayjs(trimmed);
  return fallback.isValid() ? fallback : null;
}

/**
 * Extracts a user-friendly error message from an Axios error response or network failure.
 */
export function extractErrorMessage(error, defaultMsg = 'An unexpected error occurred.') {
  if (!error) return defaultMsg;

  // 1. Check for backend response string or JSON message
  if (typeof error.response?.data === 'string' && error.response.data.trim()) {
    return error.response.data.trim();
  }
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.data?.actionResponse) {
    return error.response.data.actionResponse;
  }

  // 2. Check HTTP status code defaults
  if (error.response?.status === 401) {
    return 'Unauthorized: Invalid or missing password. Please try again...';
  }
  if (error.response?.status === 403) {
    return 'Forbidden: You do not have permission to perform this action.';
  }
  if (error.response?.status === 404) {
    return 'Requested resource not found.';
  }
  if (error.response?.status === 503) {
    return error.response?.data?.actionResponse || 
           error.response?.data?.message || 
           "I'm having a little trouble connecting right now. Please try again in a moment!";
  }
  if (error.response?.status === 500) {
    return error.response?.data?.message || 'Internal server error. Please check backend logs.';
  }

  // 3. Network or unreachable server error
  if (!error.response && (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || !error.status)) {
    return 'Unable to reach server. Please ensure the backend is running.';
  }

  if (error.message) {
    return error.message;
  }
  return defaultMsg;
}

/**
 * Exports an array of song objects to a downloadable UTF-8 CSV file.
 */
export function exportSongsToCSV(songsToExport, filenamePrefix = 'CAG_Songbook') {
  if (!songsToExport || songsToExport.length === 0) return false;

  const headers = [
    'Song Number',
    'Title',
    'Language',
    'Category',
    'Old Book Number',
    'Date Last Sung',
    'Tempo',
    'Transpose',
    'Style',
    'Multipad'
  ];

  // Helper to safely quote and escape CSV values (handles quotes, commas)
  const formatCell = (val) => {
    if (val === undefined || val === null) return '""';
    const str = String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const csvRows = [];
  csvRows.push(headers.map(h => `"${h}"`).join(','));

  for (const song of songsToExport) {
    const row = [
      formatCell(song.songNumber),
      formatCell(song.title),
      formatCell(getLanguageDisplay(song.language)),
      formatCell(getCategoryDisplay(song.category)),
      formatCell(song.oldBookNumber || ''),
      formatCell(song.dateLastSung || ''),
      formatCell(song.tempo || ''),
      formatCell(song.transpose || ''),
      formatCell(song.style || ''),
      formatCell(song.multipad || '')
    ];
    csvRows.push(row.join(','));
  }

  const csvString = csvRows.join('\r\n');
  // \uFEFF Byte Order Mark ensures UTF-8 regional characters (Tamil, Telugu, Hindi, etc.) open properly in Excel
  const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const dateSuffix = dayjs().format('YYYY-MM-DD');
  link.download = `${filenamePrefix}_${dateSuffix}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}


