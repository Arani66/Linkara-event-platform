import { Box, Card, CardContent, IconButton, Typography } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

type Props = {
  logoUrl: string;
  companyName: string;
  industry: string;
  onEditLogo?: () => void;
};

export default function ProfileCard({
  logoUrl,
  companyName,
  industry,
  onEditLogo,
}: Props) {
  return (
    <Card
      elevation={2}
      sx={{
        borderRadius: 3,
        p: 2.5,
        textAlign: "center",
      }}
    >
      <CardContent sx={{ p: 2 }}>
        <Box sx={{ position: "relative", display: "inline-block" }}>
          <Box
            component="img"
            src={logoUrl}
            alt="Company Logo"
            sx={{
              width: 170,
              height: 170,
              borderRadius: "50%",
              objectFit: "cover",
              bgcolor: "grey.200",
            }}
          />

          <IconButton
            onClick={onEditLogo}
            size="small"
            sx={{
              position: "absolute",
              bottom: -6,
              right: -6,
              bgcolor: "white",
              border: "1px solid",
              borderColor: "grey.200",
              boxShadow: 1,
              "&:hover": { bgcolor: "grey.100" },
            }}
          >
            <EditOutlinedIcon sx={{ fontSize: 18, color: "success.main" }} />
          </IconButton>
        </Box>

        <Typography sx={{ mt: 3 }} variant="body2" color="text.secondary">
          {companyName}
        </Typography>

        <Typography sx={{ mt: 2 }} variant="body2" color="text.secondary">
          {industry}
        </Typography>
      </CardContent>
    </Card>
  );
}
