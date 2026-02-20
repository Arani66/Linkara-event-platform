import { Button, Box } from "@mui/material";

type Props = {
  onClick?: () => void;
};

export default function EditButton({ onClick }: Props) {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
      <Button
        onClick={onClick}
        variant="contained"
        sx={{
          borderRadius: 999,
          px: 6,
          bgcolor: "#0D3B4C",
          "&:hover": { bgcolor: "#092A36" },
        }}
      >
        Edit
      </Button>
    </Box>
  );
}
