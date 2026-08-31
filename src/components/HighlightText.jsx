import { Box } from '@mui/material';

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'is', 'it', 'for', 'with', 'by', 'as', 'be'
]);

export default function HighlightText({ text, highlight }) {
  if (!text) return null;
  if (!highlight || !highlight.trim()) return text;

  const strText = String(text);
  const cleanHighlight = highlight.trim();

  // 1. Check if the exact full search phrase is present in the text (with word boundaries where appropriate)
  const escapedFull = cleanHighlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const fullPhraseRegex = new RegExp(`(${escapedFull})`, 'i');

  if (fullPhraseRegex.test(strText)) {
    const parts = strText.split(new RegExp(`(${escapedFull})`, 'gi'));
    return (
      <>
        {parts.map((part, index) => {
          if (!part) return null;
          const isMatch = new RegExp(`^${escapedFull}$`, 'i').test(part);
          return isMatch ? (
            <Box
              key={index}
              component="mark"
              sx={{
                backgroundColor: 'rgba(250, 204, 21, 0.35)',
                color: '#fef08a',
                fontWeight: 800,
                borderRadius: '3px',
                px: '3px',
                py: '0.5px',
                display: 'inline'
              }}
            >
              {part}
            </Box>
          ) : (
            <span key={index}>{part}</span>
          );
        })}
      </>
    );
  }

  // 2. Multi-word fallback: match significant terms with word boundary so words like 'the' don't match inside 'Other' or 'There'
  const rawTerms = cleanHighlight.split(/\s+/).filter(t => t.length > 0);
  const isMultiWord = rawTerms.length > 1;

  // Filter out common stop-words when multi-word search is conducted
  const terms = (isMultiWord
    ? rawTerms.filter(t => !STOP_WORDS.has(t.toLowerCase()) && t.length > 1)
    : rawTerms
  ).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (terms.length === 0) return strText;

  // Use word boundaries \b so we never match inside 'Other' (O-the-r) or 'There' (The-re)
  const termRegex = new RegExp(`\\b(${terms.join('|')})\\b`, 'gi');
  if (!termRegex.test(strText)) return strText;

  const parts = strText.split(termRegex);

  return (
    <>
      {parts.map((part, index) => {
        if (!part) return null;
        const isMatch = terms.some(term => new RegExp(`^${term}$`, 'i').test(part));
        return isMatch ? (
          <Box
            key={index}
            component="mark"
            sx={{
              backgroundColor: 'rgba(250, 204, 21, 0.35)',
              color: '#fef08a',
              fontWeight: 800,
              borderRadius: '3px',
              px: '3px',
              py: '0.5px',
              display: 'inline'
            }}
          >
            {part}
          </Box>
        ) : (
          <span key={index}>{part}</span>
        );
      })}
    </>
  );
}
