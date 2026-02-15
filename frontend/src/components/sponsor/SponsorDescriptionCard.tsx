import { Card, CardContent, TextField, Typography } from "@mui/material";

type Props = {
  value: string;
  onChange?: (v: string) => void;
};

export default function DescriptionCard({ value, onChange }: Props) {
  return (
    <Card elevation={2} sx={{ borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} sx={{ color: "#0B3A5B" }}>
          Description
        </Typography>

        <TextField
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          multiline
          minRows={5}
          placeholder=""
          fullWidth
          sx={{
            mt: 2,
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
              bgcolor: "grey.100",
            },
          }}
        />
      </CardContent>
    </Card>
  );
}
