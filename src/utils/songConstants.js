/**
 * Centralized constants for the Church Song Tracker application.
 * Single source of truth for categories, languages, sorting, and defaults.
 */

export const CATEGORY_OPTIONS = [
  { value: 'P', label: 'Praise' },
  { value: 'W', label: 'Worship' },
  { value: 'LT', label: "Lord's Table" },
  { value: 'GF', label: 'Good Friday' },
  { value: 'OFF', label: 'Offering' },
  { value: 'XMAS', label: 'XMAS' },
  { value: 'MARRIG', label: 'Marriage' },
  { value: 'OTH', label: 'Other' }
];

export const LANGUAGE_OPTIONS = [
  { value: 'E', label: 'English' },
  { value: 'H', label: 'Hindi' },
  { value: 'T', label: 'Telugu' },
  { value: 'O', label: 'Other' }
];

export const SORT_LABELS = {
  number_asc: 'Song #',
  date_unsung_first: 'Date (Unsung first)',
  date_recent_first: 'Date (Recent first)',
  title_asc: 'Title (A–Z)'
};

export const INITIAL_SONG_FORM = {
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
};
