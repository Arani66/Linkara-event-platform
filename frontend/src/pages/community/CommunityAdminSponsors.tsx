import React, { useState } from 'react';
import CommunityTopBar from '../../components/community/CommunityTopbar';
import CommunitySidebar from '../../components/community/CommunitySidebar';
import SponsorDashboard from '../sponsor/SponsorDashboard';

// CommunityAdminSponsors wraps the canonical SponsorDashboard with the Community-specific layout.
// The SponsorDashboard component itself handles its own sidebar/topbar,
// so we render it directly here.
const CommunityAdminSponsors = () => {
    return <SponsorDashboard />;
};

export default CommunityAdminSponsors;