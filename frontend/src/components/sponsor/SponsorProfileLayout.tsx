import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import ProfileCard from "./SponsorProfileCard";
import DescriptionCard from "./SponsorDescriptionCard";
import TagSection from "./SponsorTagSection";
import BudgetSliderCard from "./SponsorBudgetSliderCard";
import EditButton from "./SponsorEditButton";
import { CompanyProfileData } from "../../types/companyProfile";

type Props = {
  data: CompanyProfileData;
  onChange: (updated: CompanyProfileData) => void;
  preferredCategoryOptions: string[];
  isEditing: boolean;
  saving?: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onEditLogo: () => void;
};

export default function SponsorProfileLayout({
  data,
  onChange,
  preferredCategoryOptions,
  isEditing,
  saving = false,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onEditLogo,
}: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const sharedSectionCardSx = {
    borderRadius: 3,
    bgcolor: "background.paper",
    border: "1px solid",
    borderColor: "divider",
    boxShadow: theme.palette.mode === "dark" ? theme.shadows[1] : theme.shadows[2],
  };

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 3 }, py: { xs: 2, sm: 3, lg: 4 } }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "minmax(280px, 320px) minmax(0, 1fr)",
          },
          gap: { xs: 3, sm: 4, md: 4 },
          alignItems: "start",
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 2.5, sm: 3 } }}>
          <ProfileCard
            logoUrl={data.logoUrl}
            companyName={data.companyName}
            industry={data.industry}
            website={data.website}
            contactEmail={data.contactEmail}
            phoneNumber={data.phoneNumber}
            onEditLogo={onEditLogo}
          />

          {!isEditing ? (
            <EditButton onClick={onStartEdit} label="Edit Profile" />
          ) : null}
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 3, sm: 4 } }}>
            <Card elevation={2} sx={sharedSectionCardSx}>
              <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ mb: 2.5 }}>
                  Company Details
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gap: 2,
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    "& .MuiTextField-root": { minWidth: 0 },
                    "& .MuiOutlinedInput-root": { borderRadius: 2 },
                  }}
                >
                  <TextField
                    label="Contact Person"
                    value={data.fullName}
                    disabled
                    fullWidth
                    size={isMobile ? "small" : "medium"}
                  />
                  <TextField
                    label="Company Name"
                    value={data.companyName}
                    onChange={(event) => onChange({ ...data, companyName: event.target.value })}
                    disabled={!isEditing}
                    fullWidth
                    size={isMobile ? "small" : "medium"}
                  />
                  <TextField
                    label="Sponsor Tier"
                    value={data.tier}
                    onChange={(event) => onChange({ ...data, tier: event.target.value })}
                    disabled={!isEditing}
                    fullWidth
                    size={isMobile ? "small" : "medium"}
                  />
                  <TextField
                    label="Industry"
                    value={data.industry}
                    onChange={(event) => onChange({ ...data, industry: event.target.value })}
                    disabled={!isEditing}
                    fullWidth
                    size={isMobile ? "small" : "medium"}
                  />
                  <TextField
                    label="Website"
                    value={data.website}
                    onChange={(event) => onChange({ ...data, website: event.target.value })}
                    disabled={!isEditing}
                    fullWidth
                    size={isMobile ? "small" : "medium"}
                  />
                  <TextField
                    label="Contact Email"
                    value={data.contactEmail}
                    onChange={(event) => onChange({ ...data, contactEmail: event.target.value })}
                    disabled={!isEditing}
                    fullWidth
                    size={isMobile ? "small" : "medium"}
                  />
                  <TextField
                    label="Phone Number"
                    value={data.phoneNumber}
                    onChange={(event) => onChange({ ...data, phoneNumber: event.target.value })}
                    disabled={!isEditing}
                    fullWidth
                    size={isMobile ? "small" : "medium"}
                  />
                  <TextField
                    label="Minimum Budget"
                    type="number"
                    value={data.minBudget}
                    onChange={(event) =>
                      onChange({ ...data, minBudget: Number(event.target.value) || 0 })
                    }
                    disabled={!isEditing}
                    fullWidth
                    size={isMobile ? "small" : "medium"}
                  />
                  <TextField
                    label="Maximum Budget"
                    type="number"
                    value={data.maxBudget}
                    onChange={(event) =>
                      onChange({ ...data, maxBudget: Number(event.target.value) || 0 })
                    }
                    disabled={!isEditing}
                    fullWidth
                    size={isMobile ? "small" : "medium"}
                  />
                </Box>
              </CardContent>
            </Card>

            <DescriptionCard
              value={data.description}
              onChange={isEditing ? (v: string) => onChange({ ...data, description: v }) : undefined}
              readOnly={!isEditing}
            />

            <TagSection
              title="Preferred Event Categories / Interests"
              options={preferredCategoryOptions}
              selected={data.preferredCategories}
              onChange={(next) => onChange({ ...data, preferredCategories: next })}
              visibleCount={8}
              disabled={!isEditing}
            />

            <BudgetSliderCard
              value={data.maxBudget}
              min={0}
              max={1000000}
              onChange={
                isEditing
                  ? (v: number) => onChange({ ...data, maxBudget: v })
                  : undefined
              }
            />

            {isEditing ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  gap: 2,
                  mt: 1,
                  flexDirection: { xs: "column", sm: "row" },
                }}
              >
                <Button
                  onClick={onCancelEdit}
                  variant="outlined"
                  disabled={saving}
                  sx={{
                    borderRadius: 999,
                    px: 4,
                    width: { xs: "100%", sm: "auto" },
                    minHeight: 42,
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={onSaveEdit}
                  variant="contained"
                  color="primary"
                  disabled={saving}
                  sx={{
                    borderRadius: 999,
                    px: 6,
                    width: { xs: "100%", sm: "auto" },
                    minHeight: 42,
                    boxShadow: theme.shadows[2],
                  }}
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
              </Box>
            ) : null}
          </Box>
      </Box>
    </Box>
  );
}
