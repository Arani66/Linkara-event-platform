import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Snackbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import SponsorProfileLayout from "../../components/sponsor/SponsorProfileLayout";
import { CompanyProfileData } from "../../types/companyProfile";
import { SponsorProfileResponse, sponsorAPI } from "../../api/sponsor.api";

const BASE_CATEGORY_OPTIONS = [
  "Technology",
  "Finance & Banking",
  "Healthcare",
  "Education",
  "Retail & E Commerce",
  "Manufacturing",
  "Media & Entertainment",
  "Real Estate",
  "Food & Beverage",
  "Sports & Fitness",
  "Telecommunications",
  "Energy & Utilities",
  "Web Design",
  "Hackathons",
  "Machine Learning",
  "Software Development",
  "Cyber Security",
  "Data Science",
  "Robotics",
  "Public Speaking",
  "Photography",
];

const mapProfileToViewModel = (profile: SponsorProfileResponse): CompanyProfileData => ({
  fullName: profile.fullName || "",
  companyName: profile.companyName || "",
  tier: profile.tier || "basic",
  industry: profile.industry || "",
  logoUrl: profile.logoUrl || "/logo.png",
  description: profile.description || "",
  website: profile.website || "",
  contactEmail: profile.contactEmail || "",
  phoneNumber: profile.phoneNumber || "",
  preferredCategories: profile.preferredCategories || profile.interests || [],
  minBudget: profile.minBudget ?? 0,
  maxBudget: profile.maxBudget ?? 0,
});

export default function SponsorProfilePage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const isSponsorUser = useMemo(() => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}') as { role?: string };
      return (user.role || '').toLowerCase() === 'sponsor';
    } catch {
      return false;
    }
  }, []);

  const [data, setData] = useState<CompanyProfileData | null>(null);
  const [initialData, setInitialData] = useState<CompanyProfileData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(true);

  const preferredCategoryOptions = useMemo(() => {
    const options = [...BASE_CATEGORY_OPTIONS];
    for (const interest of data?.preferredCategories || []) {
      if (!options.includes(interest)) {
        options.push(interest);
      }
    }
    return options;
  }, [data?.preferredCategories]);

  const applyProfile = (profile: SponsorProfileResponse) => {
    const mapped = mapProfileToViewModel(profile);
    setData(mapped);
    setInitialData(mapped);
  };

  useEffect(() => {
    if (!isSponsorUser) {
      setLoading(false);
      setError('Only sponsor accounts can access this profile page');
      return;
    }

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        const profile = await sponsorAPI.getSponsorProfile();
        applyProfile(profile);
      } catch (fetchError: any) {
        console.error("Failed to fetch sponsor profile:", fetchError);
        setError(fetchError?.message || "Failed to load sponsor profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [isSponsorUser]);

  const handleStartEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setData(initialData);
    setIsEditing(false);
    setError(null);
  };

  const handleSave = async () => {
    if (!data) return;

    if (!data.companyName.trim()) {
      setError("Company name is required");
      return;
    }

    if (data.website && !/^https?:\/\//i.test(data.website)) {
      setError("Website must start with http:// or https://");
      return;
    }

    if (data.minBudget > data.maxBudget) {
      setError("Minimum budget cannot be greater than maximum budget");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const profileAfterFieldUpdate = await sponsorAPI.updateSponsorProfile({
        companyName: data.companyName,
        industry: data.industry,
        description: data.description,
        website: data.website,
        contactEmail: data.contactEmail,
        phoneNumber: data.phoneNumber,
        tier: data.tier,
        minBudget: data.minBudget,
        maxBudget: data.maxBudget,
      });

      const profileAfterInterestUpdate = await sponsorAPI.updateSponsorCategories(
        data.preferredCategories
      );

      applyProfile({
        ...profileAfterFieldUpdate,
        interests: profileAfterInterestUpdate.interests,
        preferredCategories: profileAfterInterestUpdate.preferredCategories,
      });

      setIsEditing(false);
      setToastMessage("Sponsor profile updated successfully");
    } catch (saveError: any) {
      console.error("Failed to save sponsor profile:", saveError);
      setError(saveError?.message || "Failed to update sponsor profile");
    } finally {
      setSaving(false);
    }
  };

  const handleEditLogoClick = () => {
    fileInputRef.current?.click();
  };

  const handleLogoFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setLogoUploading(true);
      setError(null);

      const updatedProfile = await sponsorAPI.updateSponsorLogo(file);
      const mapped = mapProfileToViewModel(updatedProfile);

      setData((prev) => (prev ? { ...prev, logoUrl: mapped.logoUrl } : mapped));
      setInitialData((prev) =>
        prev ? { ...prev, logoUrl: mapped.logoUrl } : mapped
      );
      setToastMessage("Logo updated successfully");
    } catch (uploadError: any) {
      console.error("Failed to upload sponsor logo:", uploadError);
      setError(uploadError?.message || "Failed to upload logo");
    } finally {
      setLogoUploading(false);
      event.target.value = "";
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "background.default",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!data) {
    return (
      <Box sx={{ maxWidth: 800, mx: "auto", px: { xs: 2, sm: 3 }, py: 6, minHeight: "100vh", bgcolor: "background.default" }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || "Sponsor profile not available"}
        </Alert>
        <Button onClick={() => window.location.reload()} variant="contained">
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        color: "text.primary",
        pb: { xs: 4, sm: 6 },
        overflowX: "hidden",
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleLogoFileChange}
        style={{ display: "none" }}
      />

      <Box
        sx={{
          maxWidth: 1100,
          mx: "auto",
          px: { xs: 2, sm: 3 },
          pt: { xs: 3, sm: 4 },
          pb: { xs: 1.5, sm: 2.5 },
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          borderBottom: "1px solid",
          borderColor: "divider",
          mb: { xs: 2, sm: 3 },
        }}
      >
        <Typography
          variant={isMobile ? "h6" : "h5"}
          fontWeight={700}
          color="text.primary"
          sx={{ letterSpacing: 0.2 }}
        >
          Sponsor Profile
        </Typography>
        <IconButton
          aria-label="Close sponsor profile"
          onClick={() => navigate(-1)}
          sx={{
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
            color: "text.primary",
            boxShadow: theme.shadows[1],
            "&:hover": {
              bgcolor: "action.hover",
            },
          }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      {error && (
        <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 3 }, pt: 2 }}>
          <Alert severity="error">{error}</Alert>
        </Box>
      )}

      {logoUploading && (
        <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 3 }, pt: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Uploading logo...
          </Typography>
        </Box>
      )}

      <SponsorProfileLayout
        data={data}
        onChange={setData}
        preferredCategoryOptions={preferredCategoryOptions}
        isEditing={isEditing}
        saving={saving}
        onStartEdit={handleStartEdit}
        onCancelEdit={handleCancelEdit}
        onSaveEdit={handleSave}
        onEditLogo={handleEditLogoClick}
      />

      <Snackbar
        open={!!toastMessage}
        autoHideDuration={2500}
        onClose={() => setToastMessage(null)}
        message={toastMessage || ""}
      />
    </Box>
  );
}
