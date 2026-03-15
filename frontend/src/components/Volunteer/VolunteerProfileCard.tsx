import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import {
  Avatar,
  Box,
  Button,
  Divider,
  IconButton,
  Paper,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';

interface VolunteerProfileCardProps {
  name: string;
  email: string;
  roleLabel: string;
  communitiesJoined: number;
  profileImageUrl?: string | null;
  onEditProfile: () => void;
  onEditImage: () => void;
}

const getInitials = (name: string) => {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return 'V';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

export default function VolunteerProfileCard({
  name,
  email,
  roleLabel,
  communitiesJoined,
  profileImageUrl,
  onEditProfile,
  onEditImage,
}: VolunteerProfileCardProps) {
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
      <Stack spacing={2.5} alignItems="center">
        <Box sx={{ position: 'relative' }}>
          <Avatar
            src={profileImageUrl || undefined}
            alt={name}
            sx={{
              width: { xs: 112, sm: 132 },
              height: { xs: 112, sm: 132 },
              bgcolor: 'primary.main',
              fontSize: '2.1rem',
              fontWeight: 700,
              border: '2px solid',
              borderColor: alpha(theme.palette.common.white, theme.palette.mode === 'dark' ? 0.24 : 0.6),
            }}
          >
            {getInitials(name)}
          </Avatar>
          <IconButton
            size="small"
            color="primary"
            aria-label="Edit profile image"
            onClick={onEditImage}
            sx={{
              position: 'absolute',
              right: -6,
              bottom: -6,
              bgcolor: alpha(theme.palette.background.paper, 0.95),
              border: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.8),
              boxShadow: theme.shadows[1],
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        </Box>

        <Stack spacing={0.5} width="100%" alignItems="center">
          <Typography variant="h6" fontWeight={800} textAlign="center">
            {name}
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ wordBreak: 'break-word' }}>
            {email}
          </Typography>
        </Stack>

        <Box
          sx={{
            width: '100%',
            p: 1.9,
            borderRadius: 2.25,
            border: '1px solid',
            borderColor: alpha(theme.palette.divider, 0.65),
            bgcolor: alpha(theme.palette.background.default, theme.palette.mode === 'dark' ? 0.38 : 0.62),
          }}
        >
          <Stack spacing={1.2}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.2 }}>
              <Typography variant="body2" color="text.secondary">Role</Typography>
              <Typography variant="body2" fontWeight={700}>{roleLabel}</Typography>
            </Box>
            <Divider sx={{ borderColor: alpha(theme.palette.divider, 0.55) }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.2 }}>
              <Typography variant="body2" color="text.secondary">Communities Joined</Typography>
              <Typography variant="body2" fontWeight={700}>{communitiesJoined}</Typography>
            </Box>
          </Stack>
        </Box>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2} width="100%">
          <Button variant="outlined" color="primary" onClick={onEditImage} fullWidth>
            Edit Photo
          </Button>
          <Button variant="contained" color="primary" onClick={onEditProfile} fullWidth>
            Edit Profile
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
