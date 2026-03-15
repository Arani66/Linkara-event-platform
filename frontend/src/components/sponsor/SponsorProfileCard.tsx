import { Box, Card, CardContent, IconButton, Typography, useTheme } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

type Props = {
  logoUrl: string;
  companyName: string;
  industry: string;
  website?: string;
  contactEmail?: string;
  phoneNumber?: string;
  onEditLogo?: () => void;
};

export default function ProfileCard({
  logoUrl,
  companyName,
  industry,
  website,
  contactEmail,
  phoneNumber,
  onEditLogo,
}: Props) {
  const theme = useTheme();
  const normalizedIndustry = industry?.trim();
  const cardShadow = theme.palette.mode === "dark" ? theme.shadows[1] : theme.shadows[2];

  return (
    <Card
      elevation={2}
      sx={{
        borderRadius: 3,
        p: { xs: 2, sm: 3 },
        textAlign: "center",
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: "divider",
        boxShadow: cardShadow,
      }}
    >
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Box
          sx={{
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            p: 0.8,
            borderRadius: "50%",
            bgcolor: "background.default",
            border: "1px solid",
            borderColor: "divider",
            mb: 2,
          }}
        >
          <Box
            component="img"
            src={logoUrl}
            alt="Company Logo"
            sx={{
              width: { xs: 108, sm: 132, md: 150 },
              height: { xs: 108, sm: 132, md: 150 },
              borderRadius: "50%",
              objectFit: "cover",
              bgcolor: theme.palette.mode === "dark" ? "grey.800" : "grey.200",
              maxWidth: "100%",
            }}
          />

          {onEditLogo && (
            <IconButton
              onClick={onEditLogo}
              size="small"
              sx={{
                position: "absolute",
                bottom: -4,
                right: -4,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
                boxShadow: 1,
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <EditOutlinedIcon sx={{ fontSize: 18, color: "success.main" }} />
            </IconButton>
          )}
        </Box>

        <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ lineHeight: 1.25 }}>
          {companyName || 'Company name not set'}
        </Typography>

        {normalizedIndustry ? (
          <Typography sx={{ mt: 0.75 }} variant="body2" color="text.secondary">
            {normalizedIndustry}
          </Typography>
        ) : null}

        <Box sx={{ mt: 2.5, display: "flex", flexDirection: "column", gap: 0.8 }}>
          {website && (
            <Typography sx={{ wordBreak: "break-word" }} variant="body2" color="text.secondary">
              {website}
            </Typography>
          )}

          {contactEmail && (
            <Typography sx={{ wordBreak: "break-word" }} variant="body2" color="text.secondary">
              {contactEmail}
            </Typography>
          )}

          {phoneNumber && (
            <Typography variant="body2" color="text.secondary">
              {phoneNumber}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
