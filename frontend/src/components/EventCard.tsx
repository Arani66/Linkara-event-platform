import * as React from 'react';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

interface EventCardProps {
  id: number;
  title: string;
  description?: string;
  category?: string;
  location?: string;
  eventDate?: string;
  eventTime?: string;
  imageUrl?: string;
  clubName?: string;
  onDelete?: (id: number) => void;
  onEdit?: (id: number) => void;
  onHide?: (id: number) => void;
}

export default function EventCard({
  id,
  title,
  description,
  category = 'entertainment',
  location = 'Spencer Building',
  eventDate = 'Feb 12',
  eventTime = '1:30pm',
  imageUrl,
  clubName = 'IT Rotaract Club',
  onDelete,
  onEdit,
  onHide,
}: EventCardProps) {
  const [isFavorite, setIsFavorite] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const menuOpen = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleFavoriteClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  const handleCardClick = () => {
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const handleDeleteClick = () => {
    handleMenuClose();
    if (onDelete) {
      onDelete(id);
    }
  };

  const handleEditClick = () => {
    handleMenuClose();
    if (onEdit) {
      onEdit(id);
    }
  };

  const handleHideClick = () => {
    handleMenuClose();
    if (onHide) {
      onHide(id);
    }
  };

  return (
    <>
    <Card 
      onClick={handleCardClick}
      sx={{ 
        maxWidth: 345, 
        borderRadius: 3,
        position: 'relative',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
        }
      }}>
      {/* Image with favorite heart overlay */}
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          component="img"
          height="200"
          image={imageUrl || 'https://via.placeholder.com/345x200?text=Event+Image'}
          alt={title}
          sx={{ objectFit: 'cover' }}
        />
        
        {/* Heart icon overlay */}
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            backgroundColor: 'white',
            borderRadius: '50%',
            width: 60,
            height: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          }}
        >
          <IconButton
            onClick={handleFavoriteClick}
            sx={{
              color: isFavorite ? '#ff4444' : '#ddd',
              '&:hover': {
                backgroundColor: 'transparent',
              },
            }}
          >
            {isFavorite ? (
              <FavoriteIcon sx={{ fontSize: 32 }} />
            ) : (
              <FavoriteBorderIcon sx={{ fontSize: 32 }} />
            )}
          </IconButton>
        </Box>

        {/* Category badge */}
        <Box
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            backgroundColor: '#ff4444',
            color: 'white',
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 500,
            textTransform: 'lowercase',
          }}
        >
          {category}
        </Box>

        {/* Three-dot menu button */}
        <Box
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
          }}
        >
          <IconButton
            onClick={(e) => {
              e.stopPropagation();
              handleMenuClick(e);
            }}
            sx={{
              backgroundColor: 'white',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              '&:hover': {
                backgroundColor: 'white',
              },
            }}
          >
            <MoreVertIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Menu popup */}
      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        sx={{
          '& .MuiPaper-root': {
            borderRadius: 2,
            minWidth: 180,
            boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
          },
        }}
      >
        <MenuItem onClick={handleDeleteClick} sx={{ py: 1.5 }}>
          <DeleteIcon sx={{ mr: 2, fontSize: 20 }} />
          <Typography>Delete Post</Typography>
        </MenuItem>
        <MenuItem onClick={handleEditClick} sx={{ py: 1.5 }}>
          <EditIcon sx={{ mr: 2, fontSize: 20 }} />
          <Typography>Edit Post</Typography>
        </MenuItem>
        <MenuItem onClick={handleHideClick} sx={{ py: 1.5 }}>
          <VisibilityOffIcon sx={{ mr: 2, fontSize: 20 }} />
          <Typography>Hide Post</Typography>
        </MenuItem>
      </Menu>

      {/* Card content */}
      <CardContent sx={{ pt: 4 }}>
        <Typography 
          variant="h6" 
          component="div" 
          sx={{ 
            fontWeight: 600,
            mb: 0.5,
            fontSize: '18px',
            color: '#04445F'
          }}
        >
          {title}
        </Typography>
        
        {/* Club name */}
        <Typography 
          variant="body2" 
          sx={{ 
            mb: 2,
            color: '#04445F',
            fontSize: '14px'
          }}
        >
          {clubName}
        </Typography>
        
        {/* Location */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <LocationOnIcon sx={{ fontSize: 18, color: '#04445F', mr: 1 }} />
          <Typography variant="body2" sx={{ color: '#04445F' }}>
            {location}
          </Typography>
        </Box>

        {/* Date and time */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <CalendarTodayIcon sx={{ fontSize: 16, color: '#04445F', mr: 1 }} />
          <Typography variant="body2" sx={{ color: '#04445F' }}>
            {eventDate} • {eventTime}
          </Typography>
        </Box>
      </CardContent>
    </Card>

    {/* Details Dialog */}
    <Dialog
      open={dialogOpen}
      onClose={handleDialogClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
        }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, color: '#04445F', mb: 0.5 }}>
              {title}
            </Typography>
            <Typography variant="body2" sx={{ color: '#04445F', mb: 1 }}>
              {clubName}
            </Typography>
            <Box
              sx={{
                display: 'inline-block',
                backgroundColor: '#ff4444',
                color: 'white',
                padding: '4px 12px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 500,
                textTransform: 'lowercase',
              }}
            >
              {category}
            </Box>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent>
        {imageUrl && (
          <Box
            component="img"
            src={imageUrl}
            alt={title}
            sx={{
              width: '100%',
              height: 'auto',
              maxHeight: 300,
              objectFit: 'cover',
              borderRadius: 2,
              mb: 3
            }}
          />
        )}

        {/* Location */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <LocationOnIcon sx={{ fontSize: 20, color: '#04445F', mr: 1.5 }} />
          <Typography variant="body1" sx={{ color: '#04445F', fontWeight: 500 }}>
            {location}
          </Typography>
        </Box>

        {/* Date and time */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <CalendarTodayIcon sx={{ fontSize: 18, color: '#04445F', mr: 1.5 }} />
          <Typography variant="body1" sx={{ color: '#04445F', fontWeight: 500 }}>
            {eventDate} • {eventTime}
          </Typography>
        </Box>

        {/* Description */}
        {description && (
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#04445F', mb: 1 }}>
              Description
            </Typography>
            <Typography variant="body2" sx={{ color: '#04445F', lineHeight: 1.6 }}>
              {description}
            </Typography>
          </Box>
        )}

        {!description && (
          <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
            No description available
          </Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleDialogClose} sx={{ color: '#04445F' }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
    </>
  );
}
