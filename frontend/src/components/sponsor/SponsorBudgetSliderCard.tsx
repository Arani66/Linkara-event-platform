import { Box, Card, CardContent, Slider, Typography, useMediaQuery, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";

type Props = {
  value: number;
  min?: number;
  max?: number;
  onChange?: (v: number) => void;
};

export default function BudgetSliderCard({
  value,
  min = 0,
  max = 500000,
  onChange,
}: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const cardShadow = theme.palette.mode === "dark" ? theme.shadows[1] : theme.shadows[2];
  const sliderRailColor =
    theme.palette.mode === "dark"
      ? alpha(theme.palette.primary.light, 0.25)
      : alpha(theme.palette.primary.main, 0.22);
  const valueSurface =
    theme.palette.mode === "dark"
      ? alpha(theme.palette.primary.main, 0.24)
      : alpha(theme.palette.primary.main, 0.1);
  const formatBudget = (amount: number) => `$${amount.toLocaleString()}`;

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
        <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ mb: 0.5 }}>
          Budget
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Adjust the slider to set your sponsorship budget.
        </Typography>

        <Box sx={{ mt: 2.5 }}>
          <Slider
            value={value}
            min={min}
            max={max}
            onChange={(_, v) => onChange?.(v as number)}
            disabled={!onChange}
            sx={{
              width: "100%",
              color: "primary.main",
              py: 0.8,
              "& .MuiSlider-track": {
                border: "none",
              },
              "& .MuiSlider-rail": {
                opacity: 1,
                bgcolor: sliderRailColor,
              },
              "& .MuiSlider-thumb": {
                width: 18,
                height: 18,
                bgcolor: "background.paper",
                border: "2px solid",
                borderColor: "primary.main",
                boxShadow: theme.shadows[1],
                "&:hover, &.Mui-focusVisible": {
                  boxShadow: theme.shadows[3],
                },
                "&::before": {
                  boxShadow: "none",
                },
              },
            }}
          />

          <Box
            sx={{
              mt: 1,
              display: "grid",
              gridTemplateColumns: isMobile ? "repeat(2, minmax(0, 1fr))" : "repeat(3, minmax(0, 1fr))",
              gap: 1,
              alignItems: "center",
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ textAlign: "left" }}>
              {formatBudget(min)}
            </Typography>
            {!isMobile && (
              <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center" }}>
                {formatBudget(Math.round((min + max) / 2))}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary" sx={{ textAlign: "right" }}>
              {formatBudget(max)}
            </Typography>
          </Box>

          <Box
            sx={{
              mt: 2,
              width: { xs: "100%", sm: "fit-content" },
              maxWidth: "100%",
              borderRadius: 2,
              px: 2,
              py: 1,
              bgcolor: valueSurface,
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <Typography variant="body2" color="text.primary" fontWeight={600}>
              {formatBudget(value)}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
