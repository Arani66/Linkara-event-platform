import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";

type Props = {
  title: string;

  // All possible options (includes “More” options)
  options: string[];

  // Currently selected options
  selected: string[];

  // Update selected options
  onChange: (nextSelected: string[]) => void;

  // How many to show before “MORE”
  visibleCount?: number;

  // Read-only display mode
  disabled?: boolean;
};

export default function SponsorTagSection({
  title,
  options,
  selected,
  onChange,
  visibleCount = 8,
  disabled = false,
}: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [open, setOpen] = useState(false);
  const cardShadow = theme.palette.mode === "dark" ? theme.shadows[1] : theme.shadows[2];
  const chipBaseBg =
    theme.palette.mode === "dark"
      ? alpha(theme.palette.common.white, 0.05)
      : alpha(theme.palette.common.black, 0.02);
  const chipSelectedBg = alpha(
    theme.palette.primary.main,
    theme.palette.mode === "dark" ? 0.28 : 0.14
  );
  const chipSelectedHoverBg = alpha(
    theme.palette.primary.main,
    theme.palette.mode === "dark" ? 0.36 : 0.2
  );

  const visibleOptions = useMemo(
    () => options.slice(0, visibleCount),
    [options, visibleCount]
  );

  const hasMore = options.length > visibleCount;

  const toggle = (label: string) => {
    if (disabled) return;

    const isSelected = selected.includes(label);
    const next = isSelected
      ? selected.filter((x) => x !== label)
      : [...selected, label];

    onChange(next);
  };

  const renderChip = (label: string) => {
    const isSelected = selected.includes(label);

    return (
      <Chip
        key={label}
        size={isMobile ? "small" : "medium"}
        clickable={!disabled}
        disabled={disabled}
        onClick={() => toggle(label)}
        label={label}
        icon={isSelected ? <CheckCircleIcon /> : <RadioButtonUncheckedIcon />}
        variant="outlined"
        sx={{
          borderRadius: 2,
          bgcolor: isSelected ? chipSelectedBg : chipBaseBg,
          borderColor: isSelected ? "primary.main" : "divider",
          color: isSelected ? "primary.main" : "text.primary",
          fontWeight: 500,
          cursor: disabled ? "default" : "pointer",
          maxWidth: "100%",
          height: "auto",
          py: 0.35,
          transition: theme.transitions.create(["background-color", "border-color", "transform"], {
            duration: theme.transitions.duration.shortest,
          }),
          "&:hover": disabled
            ? undefined
            : {
                bgcolor: isSelected ? chipSelectedHoverBg : "action.hover",
                borderColor: isSelected ? "primary.main" : "text.secondary",
                transform: "translateY(-1px)",
              },
          "& .MuiChip-label": {
            display: "block",
            whiteSpace: "normal",
            lineHeight: 1.3,
            px: isMobile ? 1.1 : 1.6,
          },
          "& .MuiChip-icon": {
            color: isSelected ? "primary.main" : "text.secondary",
          },
        }}
      />
    );
  };

  return (
    <Card
      elevation={2}
      sx={{ borderRadius: 3, bgcolor: "background.paper", border: "1px solid", borderColor: "divider", boxShadow: cardShadow }}
    >
      <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <Typography variant="h6" fontWeight={700} color="text.primary">
          {title}
        </Typography>

        <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", gap: { xs: 1, sm: 1.25 } }}>
          {visibleOptions.map(renderChip)}

          {hasMore && (
            <Button
              onClick={() => setOpen(true)}
              size="small"
              variant="outlined"
              sx={{
                bgcolor: chipBaseBg,
                color: "text.secondary",
                borderColor: "divider",
                boxShadow: "none",
                borderRadius: 2,
                minHeight: 32,
                px: 1.5,
                "&:hover": {
                  bgcolor: "action.hover",
                  boxShadow: "none",
                  borderColor: "text.secondary",
                },
              }}
            >
              MORE
            </Button>
          )}
        </Box>
      </CardContent>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{title}</DialogTitle>

        <DialogContent>
          <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 1.5 }}>
            {options.map(renderChip)}
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}
