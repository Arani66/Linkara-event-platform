import { Box, Button, Chip, Paper, Stack, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';

interface VolunteerInterestsSectionProps {
  interests: string[];
  onEditInterests: () => void;
}

export default function VolunteerInterestsSection({ interests, onEditInterests }: VolunteerInterestsSectionProps) {
  const theme = useTheme();

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderRadius: 3,
        border: '1px solid',
        borderColor: alpha(theme.palette.divider, 0.75),
        bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.82 : 0.96),
        boxShadow: theme.palette.mode === 'dark' ? '0 10px 24px rgba(0,0,0,0.28)' : theme.shadows[2],
        backdropFilter: 'blur(6px)',
      }}
    >
      <Stack spacing={2.5}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}>
          <Box>
            <Typography variant="h6" fontWeight={800}>
              Interests
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
              Highlight what you enjoy so recommendations stay relevant.
            </Typography>
          </Box>
          <Button variant="outlined" color="primary" onClick={onEditInterests}>
            Edit Interests
          </Button>
        </Box>

        {interests.length === 0 ? (
          <Box
            sx={{
              border: '1px dashed',
              borderColor: alpha(theme.palette.divider, 0.8),
              borderRadius: 2,
              p: 2,
              bgcolor: alpha(theme.palette.background.default, theme.palette.mode === 'dark' ? 0.38 : 0.68),
            }}
          >
            <Typography variant="body2" color="text.secondary">
              No interests added yet.
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
              p: 1,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.background.default, theme.palette.mode === 'dark' ? 0.35 : 0.58),
              border: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.6),
            }}
          >
            {interests.map((interest) => (
              <Chip
                key={interest}
                label={interest}
                color="primary"
                variant={theme.palette.mode === 'dark' ? 'filled' : 'outlined'}
                sx={{
                  borderColor: alpha(theme.palette.primary.main, 0.55),
                  '& .MuiChip-label': { fontWeight: 600 },
                }}
              />
            ))}
          </Box>
        )}
      </Stack>
    </Paper>
  );
}
