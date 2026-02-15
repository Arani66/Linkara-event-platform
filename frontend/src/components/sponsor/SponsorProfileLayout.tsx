import { Box } from "@mui/material";
import ProfileCard from "./SponsorProfileCard";
import DescriptionCard from "./SponsorDescriptionCard";
import TagSection from "./SponsorTagSection";
import BudgetSliderCard from "./SponsorBudgetSliderCard";
import EditButton from "./SponsorEditButton";
import { CompanyProfileData } from "../../types/companyProfile";

type Props = {
  data: CompanyProfileData;
  onChange: (updated: CompanyProfileData) => void;

  // ✅ add these
  preferredCategoryOptions: string[];
  targetAudienceOptions: string[];
};

export default function SponsorProfileLayout({
  data,
  onChange,
  preferredCategoryOptions,
  targetAudienceOptions,
}: Props) {
  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: 3, py: 5 }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "360px 1fr" },
          gap: 5,
          alignItems: "start",
        }}
      >
        {/* LEFT */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <ProfileCard
            logoUrl={data.logoUrl}
            companyName={data.companyName}
            industry={data.industry}
            onEditLogo={() => console.log("Edit logo")}
          />

          <BudgetSliderCard
            value={data.budget}
            onChange={(v: number) => onChange({ ...data, budget: v })}
          />
        </Box>

        {/* RIGHT */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <DescriptionCard
            value={data.description}
            onChange={(v: string) => onChange({ ...data, description: v })}
          />

          {/* ✅ UPDATED */}
          <TagSection
            title="Preferred Event Categories"
            options={preferredCategoryOptions}
            selected={data.preferredCategories}
            onChange={(next) => onChange({ ...data, preferredCategories: next })}
            visibleCount={8}
          />

          {/* ✅ UPDATED */}
          <TagSection
            title="Target Audience"
            options={targetAudienceOptions}
            selected={data.targetAudience}
            onChange={(next) => onChange({ ...data, targetAudience: next })}
            visibleCount={8}
          />

          <EditButton onClick={() => console.log("Edit clicked")} />
        </Box>
      </Box>
    </Box>
  );
}
