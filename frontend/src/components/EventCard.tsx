import * as React from 'react';
import { styled } from '@mui/material/styles';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Collapse from '@mui/material/Collapse';
import Avatar from '@mui/material/Avatar';
import IconButton, { IconButtonProps } from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { red } from '@mui/material/colors';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ShareIcon from '@mui/icons-material/Share';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MoreVertIcon from '@mui/icons-material/MoreVert';

interface ExpandMoreProps extends IconButtonProps {
  expand: boolean;
}

const ExpandMore = styled((props: ExpandMoreProps) => {
  const { expand, ...other } = props;
  return <IconButton {...other} />;
})(({ theme }) => ({
  marginLeft: 'auto',
  transition: theme.transitions.create('transform', {
    duration: theme.transitions.duration.shortest,
  }),
  variants: [
    {
      props: ({ expand }) => !expand,
      style: {
        transform: 'rotate(0deg)',
      },
    },
    {
      props: ({ expand }) => !!expand,
      style: {
        transform: 'rotate(180deg)',
      },
    },
  ],
}));

export default function EventCard() {
  const [expanded, setExpanded] = React.useState(false);

  const handleExpandClick = () => {
    setExpanded(!expanded);
  };

  return (
    <Card sx={{ maxWidth: 345 }}>
      <CardHeader
        avatar={
          <Avatar sx={{ bgcolor: red[500] }} aria-label="event">
            E
          </Avatar>
        }
        action={
          <IconButton aria-label="settings">
            <MoreVertIcon />
          </IconButton>
        }
        title="Tech Conference 2025"
        subheader="January 15, 2026"
      />
      <CardMedia
        component="img"
        height="194"
        image="/static/images/events/tech-conference.jpg"
        alt="Event image"
      />
      <CardContent>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Join us for an exciting day of learning and networking with industry leaders. 
          Discover the latest trends in technology and connect with fellow professionals.
        </Typography>
      </CardContent>
      <CardActions disableSpacing>
        <IconButton aria-label="add to favorites">
          <FavoriteIcon />
        </IconButton>
        <IconButton aria-label="share">
          <ShareIcon />
        </IconButton>
        <ExpandMore
          expand={expanded}
          onClick={handleExpandClick}
          aria-expanded={expanded}
          aria-label="show more"
        >
          <ExpandMoreIcon />
        </ExpandMore>
      </CardActions>
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <CardContent>
          <Typography sx={{ marginBottom: 2 }}>Event Details:</Typography>
          <Typography sx={{ marginBottom: 2 }}>
            <strong>Location:</strong> Convention Center, Downtown
          </Typography>
          <Typography sx={{ marginBottom: 2 }}>
            <strong>Time:</strong> 9:00 AM - 5:00 PM
          </Typography>
          <Typography sx={{ marginBottom: 2 }}>
            <strong>Schedule:</strong> The event kicks off with a keynote speech from 
            industry leaders, followed by breakout sessions covering topics like AI, 
            cloud computing, and cybersecurity. Lunch will be provided, and there will 
            be networking opportunities throughout the day.
          </Typography>
          <Typography sx={{ marginBottom: 2 }}>
            <strong>What to Expect:</strong> Interactive workshops, panel discussions, 
            product demos, and plenty of chances to connect with speakers and attendees. 
            Don&apos;t miss the closing reception!
          </Typography>
          <Typography>
            <strong>Registration:</strong> Visit our website to register. Early bird 
            pricing available until December 31st.
          </Typography>
        </CardContent>
      </Collapse>
    </Card>
  );
}
