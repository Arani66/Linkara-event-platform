import type { ReactNode } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { Dialog, DialogActions, DialogContent, DialogTitle, IconButton, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';

interface VolunteerModalProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export default function VolunteerModal({ title, open, onClose, children, footer }: VolunteerModalProps) {
  const theme = useTheme();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: 2.5,
          border: '1px solid',
          borderColor: alpha(theme.palette.divider, 0.75),
          bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.95 : 1),
          boxShadow: theme.palette.mode === 'dark' ? '0 18px 42px rgba(0,0,0,0.42)' : theme.shadows[8],
        },
      }}
    >
      <DialogTitle sx={{ pr: 6, pb: 1.25, fontWeight: 800 }}>{title}</DialogTitle>
      <IconButton
        aria-label="close"
        onClick={onClose}
        sx={{
          position: 'absolute',
          right: 8,
          top: 8,
          color: 'text.secondary',
        }}
      >
        <CloseIcon />
      </IconButton>
      <DialogContent dividers>{children}</DialogContent>
      {footer ? <DialogActions sx={{ px: 3, py: 1.5 }}>{footer}</DialogActions> : null}
    </Dialog>
  );
}
