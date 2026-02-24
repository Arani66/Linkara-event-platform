import { Box, Card, CardContent, Typography } from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import PeopleIcon from "@mui/icons-material/People";
import EventIcon from "@mui/icons-material/Event";

type Props = {
  totalSponsored?: number;
  events?: number;
  peopleReached?: string;
};

export default function SponsorStatsCard({
  totalSponsored = 0,
  events = 0,
  peopleReached = "0",
}: Props) {
  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    }
    if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(1)}K`;
    }
    return `$${amount}`;
  };

  const stats = [
    {
      label: "Total Sponsored",
      value: formatCurrency(totalSponsored),
      icon: <TrendingUpIcon sx={{ fontSize: 28, color: "#2563eb" }} />,
      bgColor: "#eff6ff",
    },
    {
      label: "Events",
      value: events,
      icon: <EventIcon sx={{ fontSize: 28, color: "#059669" }} />,
      bgColor: "#f0fdf4",
    },
    {
      label: "People Reached",
      value: peopleReached,
      icon: <PeopleIcon sx={{ fontSize: 28, color: "#dc2626" }} />,
      bgColor: "#fef2f2",
    },
  ];

  return (
    <Card elevation={2} sx={{ borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
          Sponsorship Statistics
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)",
            },
            gap: 2,
          }}
        >
          {stats.map((stat, index) => (
            <Box
              key={index}
              sx={{
                p: 3,
                borderRadius: 2,
                bgcolor: stat.bgColor,
                textAlign: "center",
              }}
            >
              <Box sx={{ mb: 1.5 }}>{stat.icon}</Box>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 1 }}
              >
                {stat.label}
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                {stat.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}
