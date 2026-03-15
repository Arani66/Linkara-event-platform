import { Card, CardContent, TextField, Typography, useMediaQuery, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";

type Props = {
  value: string;
  onChange?: (v: string) => void;
  readOnly?: boolean;
};

export default function DescriptionCard({ value, onChange, readOnly = false }: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const cardShadow = theme.palette.mode === "dark" ? theme.shadows[1] : theme.shadows[2];
  const inputBackground =
    theme.palette.mode === "dark"
      ? alpha(theme.palette.common.white, 0.05)
      : alpha(theme.palette.common.black, 0.02);

  return (
    <Card
      elevation={2}
      sx={{
        borderRadius: 3,
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: "divider",
        boxShadow: cardShadow,
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ mb: 1.5 }}>
          Description
        </Typography>

        <TextField
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          multiline
          minRows={isMobile ? 4 : 5}
          fullWidth
          InputProps={{ readOnly }}
          placeholder="Add a short company description"
          size={isMobile ? "small" : "medium"}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
              bgcolor: inputBackground,
              transition: theme.transitions.create(["background-color", "box-shadow"], {
                duration: theme.transitions.duration.shortest,
              }),
              "&:hover": {
                bgcolor: "action.hover",
              },
            },
            "& .MuiInputBase-inputMultiline": {
              lineHeight: 1.6,
            },
          }}
        />
      </CardContent>
    </Card>
  );
}
