import { useState } from "react";
import SponsorProfileLayout from "../../components/sponsor/SponsorProfileLayout";
import { CompanyProfileData } from "../../types/companyProfile";

export default function SponsorProfilePage() {
  // ✅ Full option lists (includes “More” options)
  const preferredCategoryOptions = [
    "Web design",
    "Hackathons",
    "Swimming",
    "Software Developement",
    "Table Tennis",
    "Carom",
    "Machine Learning",
    "Computer Programming",
    "UI/UX",
    "Cyber Security",
    "Data Science",
    "Robotics",
    "Public Speaking",
    "Photography",
  ];

  const targetAudienceOptions = [
    "Undergraduates",
    "Graduates",
    "School",
    "Engineering Students",
    "School Leavers",
    "Postgraduates",
    "Working Professionals",
  ];

  const [data, setData] = useState<CompanyProfileData>({
    companyName: "Surge Global",
    industry: "Digital Marketing",
    logoUrl: "/logo.png",

    description: "",

    // ✅ selected defaults
    preferredCategories: preferredCategoryOptions.slice(0, 8),
    targetAudience: targetAudienceOptions.slice(0, 5),

    budget: 120000,
  });

  return (
    <SponsorProfileLayout
      data={data}
      onChange={setData}
      preferredCategoryOptions={preferredCategoryOptions}
      targetAudienceOptions={targetAudienceOptions}
    />
  );
}
