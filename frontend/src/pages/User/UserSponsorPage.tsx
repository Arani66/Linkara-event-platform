import React from 'react';
import SponsorTopBar from '../../components/sponsor/SponsorTopbar';
import Sidebar from '../../components/Sidebar';
import SponsorDashboard from '../sponsor/SponsorDashboard';

// UserSponsorPage wraps the canonical SponsorDashboard with the User-specific Sidebar.
// The SponsorDashboard component itself handles layout (topbar, sidebar, content).
// We simply render it here since it already includes its own SponsorSidebar and SponsorTopBar.
const UserSponsorPage = () => {
    return <SponsorDashboard />;
};

export default UserSponsorPage;