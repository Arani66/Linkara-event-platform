import { useState, useEffect } from "react";
import SponsorProfileLayout from "../../components/sponsor/SponsorProfileLayout";
import SponsorStatsCard from "../../components/sponsor/SponsorStatsCard";
import { CompanyProfileData } from "../../types/companyProfile";
import { sponsorAPI } from "../../api/sponsor.api";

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

  const [stats, setStats] = useState({
    totalSponsored: 0,
    events: 0,
    peopleReached: "0",
  });

  const [loading, setLoading] = useState(true);

  // Fetch sponsor profile data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profile = await sponsorAPI.getProfile();
        setStats({
          totalSponsored: profile.total_sponsored_amount || 0,
          events: profile.events || 0,
          peopleReached: profile.people_reached || "0",
        });
      } catch (error) {
        console.error("Failed to fetch sponsor profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  return (
    <div>
      <SponsorProfileLayout
        data={data}
        onChange={setData}
        preferredCategoryOptions={preferredCategoryOptions}
        targetAudienceOptions={targetAudienceOptions}
      />
      
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 12px 40px" }}>
        <SponsorStatsCard
          totalSponsored={stats.totalSponsored}
          events={stats.events}
          peopleReached={stats.peopleReached}
        />
      </div>
    </div>
  );
}
