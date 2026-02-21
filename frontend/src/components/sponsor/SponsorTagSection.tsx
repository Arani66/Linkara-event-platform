import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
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
};

export default function SponsorTagSection({
  title,
  options,
  selected,
  onChange,
  visibleCount = 8,
}: Props) {
  const [open, setOpen] = useState(false);

  const visibleOptions = useMemo(
    () => options.slice(0, visibleCount),
    [options, visibleCount]
  );

  const hasMore = options.length > visibleCount;

  const toggle = (label: string) => {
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
        clickable
        onClick={() => toggle(label)}
        label={label}
        icon={isSelected ? <CheckCircleIcon /> : <RadioButtonUncheckedIcon />}
        variant="outlined"
        sx={{
          borderRadius: 2,
          bgcolor: "white",
          borderColor: isSelected ? "success.main" : "grey.300",
          "& .MuiChip-icon": {
            color: isSelected ? "success.main" : "grey.500",
          },
        }}
      />
    );
  };

  return (
    <Box>
      <Typography variant="subtitle1" fontWeight={700} sx={{ color: "#0B3A5B" }}>
        {title}
      </Typography>

      <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", gap: 1.5 }}>
        {visibleOptions.map(renderChip)}

        {hasMore && (
          <Button
            onClick={() => setOpen(true)}
            size="small"
            variant="contained"
            sx={{
              bgcolor: "grey.300",
              color: "grey.800",
              boxShadow: "none",
              borderRadius: 2,
              "&:hover": { bgcolor: "grey.400", boxShadow: "none" },
            }}
          >
            MORE
          </Button>
        )}
      </Box>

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
    </Box>
  );
}
