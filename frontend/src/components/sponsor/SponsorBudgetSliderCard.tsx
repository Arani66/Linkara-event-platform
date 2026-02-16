import { Box, Card, CardContent, Slider, Typography } from "@mui/material";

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
  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
        Budget
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Adjust the slider to set your sponsorship budget.
      </Typography>

      <Box sx={{ mt: 2 }}>
        <Slider
          value={value}
          min={min}
          max={max}
          onChange={(_, v) => onChange?.(v as number)}
          sx={{ width: "100%" }}
        />

        <Box sx={{ mt: 1, display: "flex", justifyContent: "space-between" }}>
          <Typography variant="caption" color="text.secondary">
            {min.toLocaleString()}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {Math.round((min + max) / 2).toLocaleString()}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {max.toLocaleString()}
          </Typography>
        </Box>

        <Card
          elevation={1}
          sx={{
            mt: 2,
            width: "fit-content",
            borderRadius: 2,
            px: 2,
            py: 0.8,
          }}
        >
          <Typography variant="body2">{value.toLocaleString()}</Typography>
        </Card>
      </Box>
    </Box>
  );
}
