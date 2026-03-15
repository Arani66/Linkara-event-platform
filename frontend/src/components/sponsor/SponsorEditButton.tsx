import { Button, Box } from "@mui/material";

type Props = {
  onClick?: () => void;
  label?: string;
  disabled?: boolean;
};

export default function EditButton({ onClick, label = 'Edit', disabled = false }: Props) {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 2, width: "100%" }}>
      <Button
        onClick={onClick}
        disabled={disabled}
        variant="contained"
        color="primary"
        sx={{
          borderRadius: 999,
          px: { xs: 4, sm: 6 },
          width: { xs: "100%", sm: "auto" },
        }}
      >
        {label}
      </Button>
    </Box>
  );
}
