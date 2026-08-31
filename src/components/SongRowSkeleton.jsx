import { memo } from 'react';
import { Paper, Box, Skeleton, Typography } from '@mui/material';

const SongRowSkeleton = memo(function SongRowSkeleton({ index }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1, sm: 1.5 },
        mb: 1.5,
        width: '100%'
      }}
    >
      {/* Muted Serial Number Placeholder */}
      <Typography
        variant="body2"
        sx={{
          minWidth: { xs: '24px', sm: '32px' },
          textAlign: 'right',
          color: '#64748b',
          fontWeight: 700,
          fontSize: { xs: '0.8rem', sm: '0.875rem' },
          userSelect: 'none',
          flexShrink: 0
        }}
      >
        {index}
      </Typography>

      {/* Main Skeleton Card with Enhanced Wave Shimmer */}
      <Paper
        elevation={0}
        sx={{
          flexGrow: 1,
          minWidth: 0,
          p: { xs: 1.75, sm: 2 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#1e293b',
          border: '1px solid rgba(51, 65, 85, 0.8)',
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
          // Full-card ambient shimmer sweep
          '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            transform: 'translateX(-100%)',
            backgroundImage: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.04) 30%, rgba(255, 255, 255, 0.08) 50%, transparent 70%)',
            animation: 'fullCardShimmer 1.8s infinite'
          },
          '@keyframes fullCardShimmer': {
            '100%': {
              transform: 'translateX(100%)'
            }
          },
          // Enhance wave contrast for dark mode
          '& .MuiSkeleton-wave::after': {
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent) !important'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2.5 }, flexGrow: 1, minWidth: 0, mr: 1 }}>
          {/* Song Number Badge Skeleton */}
          <Skeleton
            variant="rounded"
            animation="wave"
            sx={{
              width: 46,
              height: 38,
              borderRadius: '10px',
              backgroundColor: 'rgba(37, 99, 235, 0.4)',
              flexShrink: 0
            }}
          />

          {/* Title & Metadata Chips Skeleton */}
          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            {/* Title Line */}
            <Skeleton
              variant="text"
              animation="wave"
              sx={{
                width: { xs: '75%', sm: '48%' },
                height: 24,
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                borderRadius: 1,
                mb: 0.75
              }}
            />

            {/* Chips Placeholder Row */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              <Skeleton
                variant="rounded"
                animation="wave"
                sx={{
                  width: 65,
                  height: 22,
                  borderRadius: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.09)'
                }}
              />
              <Skeleton
                variant="rounded"
                animation="wave"
                sx={{
                  width: 75,
                  height: 22,
                  borderRadius: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.09)'
                }}
              />
              <Skeleton
                variant="rounded"
                animation="wave"
                sx={{
                  width: 90,
                  height: 22,
                  borderRadius: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.09)',
                  display: { xs: 'none', sm: 'inline-block' }
                }}
              />
              <Skeleton
                variant="rounded"
                animation="wave"
                sx={{
                  width: 110,
                  height: 22,
                  borderRadius: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.09)',
                  display: { xs: 'none', md: 'inline-block' }
                }}
              />
            </Box>
          </Box>
        </Box>

        {/* Right Arrow / Action Placeholder */}
        <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
          <Skeleton
            variant="text"
            animation="wave"
            sx={{
              width: 70,
              height: 20,
              backgroundColor: 'rgba(255, 255, 255, 0.09)',
              borderRadius: 1
            }}
          />
        </Box>
      </Paper>
    </Box>
  );
});

export default SongRowSkeleton;
