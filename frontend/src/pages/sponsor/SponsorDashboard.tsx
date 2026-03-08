import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { ChevronDown, Send } from 'lucide-react';
import SponsorTopBar from '../../components/sponsor/SponsorTopbar';
import SponsorSidebar from '../../components/sponsor/SponsorSidebar';
import { adminAPI, AdminSponsor } from '../../api/admin.api';
import ChatbotWidget from '../../components/sponsor/ChatbotWidget';
import { useTheme } from '../../App';

// --- Types ---
interface Sponsor {
    id: string;
    name: string;
    category: string;
    tier: 'Gold' | 'Silver' | 'Bronze';
    logo: string;
    totalSponsored: string;
    events: number;
    peopleReached: string;
    rank?: number;
}

// --- Style Helpers & Constants ---
const colors = {
    gold: { bg: '#eab308', border: '#facc15' },
    silver: { bg: '#9ca3af', border: '#d1d5db' },
    bronze: { bg: '#ea580c', border: '#f97316' },
    default: { bg: '#d1d5db', border: '#e5e7eb' }
};

const getTierStyles = (tier: string) => {
    switch (tier) {
        case 'Gold': return colors.gold;
        case 'Silver': return colors.silver;
        case 'Bronze': return colors.bronze;
        default: return colors.default;
    }
};

// --- Styled Components ---

const DashboardContainer = styled.div`
    width: 100%;
    padding: 1rem;

    @media (min-width: 768px) {
        padding: 1.5rem;
    }
    @media (min-width: 1024px) {
        padding: 2rem;
    }
`;

// Header Section
const HeaderSection = styled.div`
    margin-bottom: 2rem;
    text-align: center;
`;

const HeaderTitleRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    margin-bottom: 1rem;
`;

const TitleIcon = styled.div`
    font-size: 2.25rem;
`;

const Title = styled.h1<{ $dark: boolean }>`
    font-size: 1.5rem;
    font-weight: 700;
    color: ${({ $dark }) => ($dark ? '#f9fafb' : '#1f2937')};

    @media (min-width: 768px) {
        font-size: 1.875rem;
    }
`;

const Subtitle = styled.p<{ $dark: boolean }>`
    font-size: 0.875rem;
    color: ${({ $dark }) => ($dark ? '#9ca3af' : '#4b5563')};
    max-width: 48rem;
    margin: 0 auto;

    @media (min-width: 768px) {
        font-size: 1rem;
    }
`;

// Leaderboard Section
const LeaderboardGrid = styled.div`
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
    margin-bottom: 3rem;

    @media (min-width: 768px) {
        grid-template-columns: repeat(2, 1fr);
    }
    @media (min-width: 1024px) {
        grid-template-columns: repeat(3, 1fr);
    }
`;

const LeaderboardCard = styled.div<{ $tier: string; $dark: boolean }>`
    position: relative;
    background-color: ${({ $dark }) => ($dark ? '#1f2937' : 'white')};
    border-radius: 1rem;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    border: 2px solid ${({ $tier }) => getTierStyles($tier).border};
    padding: 1.5rem;
    transition: transform 0.2s;

    &:hover {
        transform: scale(1.05);
    }
`;

const TierBadge = styled.span<{ $tier: string }>`
    background-color: ${({ $tier }) => getTierStyles($tier).bg};
    color: white;
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
`;

const BadgeContainer = styled.div`
    position: absolute;
    top: 1rem;
    right: 1rem;
`;

const RankBadge = styled.div`
    position: absolute;
    top: -0.75rem;
    left: -0.75rem;
    background: linear-gradient(to bottom right, #facc15, #ca8a04);
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 9999px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 700;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
`;

const CardContent = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-top: 1rem;
`;

const LargeLogo = styled.div`
    font-size: 3.75rem;
    margin-bottom: 1rem;
`;

const SponsorName = styled.h3<{ $dark: boolean }>`
    font-size: 1.25rem;
    font-weight: 700;
    color: ${({ $dark }) => ($dark ? '#f9fafb' : '#1f2937')};
    margin-bottom: 0.25rem;
`;

const SponsorCategory = styled.p<{ $dark: boolean }>`
    font-size: 0.875rem;
    color: ${({ $dark }) => ($dark ? '#9ca3af' : '#6b7280')};
    margin-bottom: 1.5rem;
`;

const StatsContainer = styled.div`
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
`;

const StatRow = styled.div`
    display: flex;
    justify-content: space-between;
    font-size: 0.875rem;
`;

const StatLabel = styled.span<{ $dark: boolean }>`
    color: ${({ $dark }) => ($dark ? '#9ca3af' : '#4b5563')};
`;

const StatValue = styled.span<{ $dark: boolean }>`
    font-weight: 600;
    color: ${({ $dark }) => ($dark ? '#f9fafb' : '#1f2937')};
`;

const MoreInfoButton = styled.button<{ $dark: boolean }>`
    margin-top: 1rem;
    font-size: 0.875rem;
    color: ${({ $dark }) => ($dark ? '#60a5fa' : '#2563eb')};
    display: flex;
    align-items: center;
    gap: 0.25rem;
    background: none;
    border: none;
    cursor: pointer;

    &:hover {
        color: ${({ $dark }) => ($dark ? '#93c5fd' : '#1e40af')};
    }
`;

const RotateIcon = styled.div<{ $expanded: boolean }>`
    display: flex;
    transition: transform 0.2s;
    transform: ${({ $expanded }) => ($expanded ? 'rotate(180deg)' : 'rotate(0deg)')};
`;

// All Sponsors Section
const AllSponsorsSection = styled.div`
    margin-bottom: 1.5rem;
`;

const SectionHeader = styled.div`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1.5rem;
`;

const SectionTitleIcon = styled.div`
    font-size: 1.5rem;
`;

const SectionTitle = styled.h2<{ $dark: boolean }>`
    font-size: 1.25rem;
    font-weight: 700;
    color: ${({ $dark }) => ($dark ? '#f9fafb' : '#1f2937')};

    @media (min-width: 768px) {
        font-size: 1.5rem;
    }
`;

const SponsorsList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 1rem;
`;

const SponsorRowCard = styled.div<{ $dark: boolean }>`
    background-color: ${({ $dark }) => ($dark ? '#1f2937' : 'white')};
    border-radius: 0.75rem;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    padding: 1rem;
    transition: box-shadow 0.2s;

    &:hover {
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    }

    @media (min-width: 768px) {
        padding: 1.5rem;
    }
`;

const RowContent = styled.div`
    display: flex;
    flex-direction: column;
    gap: 1rem;

    @media (min-width: 768px) {
        flex-direction: row;
        align-items: center;
    }
`;

const SponsorInfoGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 1rem;
    flex: 1;
`;

const LogoCircle = styled.div`
    width: 4rem;
    height: 4rem;
    background: linear-gradient(to bottom right, #60a5fa, #2563eb);
    border-radius: 9999px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.875rem;
    flex-shrink: 0;
`;

const NameTierGroup = styled.div`
    flex: 1;
    min-width: 0;
`;

const NameRow = styled.div`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.25rem;
`;

const RowSponsorName = styled.h3<{ $dark: boolean }>`
    font-size: 1.125rem;
    font-weight: 700;
    color: ${({ $dark }) => ($dark ? '#f9fafb' : '#1f2937')};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
`;

const RowTierBadge = styled.span<{ $tier: string }>`
    background-color: ${({ $tier }) => getTierStyles($tier).bg};
    color: white;
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.25rem 0.5rem;
    border-radius: 9999px;
`;

const StatsGroup = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;

    @media (min-width: 768px) {
        gap: 2rem;
        flex-wrap: nowrap;
    }
`;

const StatItem = styled.div`
    text-align: center;
`;

const StatItemLabel = styled.p<{ $dark: boolean }>`
    font-size: 0.75rem;
    color: ${({ $dark }) => ($dark ? '#9ca3af' : '#6b7280')};
    margin-bottom: 0.25rem;
`;

const SendProposalButton = styled.button<{ $dark: boolean }>`
    background-color: ${({ $dark }) => ($dark ? '#374151' : '#e5e7eb')};
    color: ${({ $dark }) => ($dark ? '#e5e7eb' : '#374151')};
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    border: none;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.2s;

    &:hover {
        background-color: ${({ $dark }) => ($dark ? '#4b5563' : '#d1d5db')};
    }
`;


// --- Component ---
const SponsorDashboard = () => {
    const { isDarkMode } = useTheme();
    const [expandedCard, setExpandedCard] = useState<string | null>(null);

    // Default dummy data (IDs match database)
    const defaultSponsors: Sponsor[] = [
        {
            id: '3',
            name: 'WS02',
            category: 'Technology',
            tier: 'Gold',
            logo: '🔶',
            totalSponsored: '$1.8M',
            events: 32,
            peopleReached: '950K',
            rank: 1
        },
        {
            id: '4',
            name: 'Virtusa',
            category: 'Technology',
            tier: 'Silver',
            logo: '💜',
            totalSponsored: '$1.8M',
            events: 32,
            peopleReached: '950K',
            rank: 2
        },
        {
            id: '5',
            name: 'HNB Bank',
            category: 'Finance',
            tier: 'Bronze',
            logo: '🏦',
            totalSponsored: '$1.8M',
            events: 32,
            peopleReached: '950K',
            rank: 3
        },
        {
            id: '6',
            name: 'Nolimit',
            category: 'Fashion & Apparel',
            tier: 'Bronze',
            logo: '👕',
            totalSponsored: '$450K',
            events: 12,
            peopleReached: '350K'
        },
        {
            id: '7',
            name: 'Abans',
            category: 'Electronics Retail',
            tier: 'Gold',
            logo: '🔌',
            totalSponsored: '$450K',
            events: 12,
            peopleReached: '350K'
        }
    ];

    const [sponsors, setSponsors] = useState<Sponsor[]>(defaultSponsors);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch sponsors from backend on mount
    useEffect(() => {
        const fetchSponsors = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await adminAPI.getSponsors();

                // Transform API data to UI format
                const transformedData: Sponsor[] = data.map((sponsor: AdminSponsor) => ({
                    id: sponsor.id.toString(),
                    name: sponsor.company_name,
                    category: 'Technology',
                    tier: (sponsor.tier.charAt(0).toUpperCase() + sponsor.tier.slice(1)) as 'Gold' | 'Silver' | 'Bronze',
                    logo: '🏢',
                    totalSponsored: `$${(sponsor.total_sponsored_amount / 1000000).toFixed(1)}M`,
                    events: sponsor.events,
                    peopleReached: sponsor.people_reached
                }));

                // Sort by total sponsored amount and add rank to top 3
                const sorted = transformedData.sort((a, b) => {
                    const aAmount = parseFloat(a.totalSponsored) * 1000000;
                    const bAmount = parseFloat(b.totalSponsored) * 1000000;
                    return bAmount - aAmount;
                });

                // Add rank to top 3
                const withRank = sorted.map((s, i) => ({
                    ...s,
                    rank: i < 3 ? i + 1 : undefined
                }));

                setSponsors(withRank);
            } catch (err) {
                console.error('Failed to fetch sponsors:', err);
                console.log('Using default sponsor data');
                setSponsors(defaultSponsors);
            } finally {
                setLoading(false);
            }
        };

        fetchSponsors();
    }, []);

    // Split sponsors into leaderboard (top 3) and all sponsors
    const leaderboardSponsors = sponsors.filter(s => s.rank);
    const allSponsors = sponsors.slice(3);

    return (
        <div className={`flex h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
            <SponsorSidebar />
            <div className="flex-1 flex flex-col h-full relative">
                <SponsorTopBar
                />
                <div className="flex-1 overflow-y-auto">
                    <DashboardContainer>
                        {/* Header Section */}
                        <HeaderSection>
                            <HeaderTitleRow>
                                <TitleIcon>🏆</TitleIcon>
                                <Title $dark={isDarkMode}>Top Sponsors LeaderBoard</Title>
                            </HeaderTitleRow>
                            <Subtitle $dark={isDarkMode}>
                                Celebrating our amazing sponsors who make incredible events possible. Their support help us
                                bring communities together and create unforgettable experiences
                            </Subtitle>
                        </HeaderSection>

                        {/* Loading or Error State */}
                        {loading && (
                            <div style={{ textAlign: 'center', padding: '2rem', color: isDarkMode ? '#9ca3af' : '#6b7280' }}>
                                Loading sponsors...
                            </div>
                        )}

                        {error && (
                            <div style={{ textAlign: 'center', padding: '2rem', color: '#dc2626' }}>
                                {error}
                            </div>
                        )}

                        {/* Leaderboard Cards */}
                        {!loading && !error && (
                            <LeaderboardGrid>
                                {leaderboardSponsors.map((sponsor) => (
                                    <LeaderboardCard key={sponsor.id} $tier={sponsor.tier} $dark={isDarkMode}>
                                        {/* Tier Badge */}
                                        <BadgeContainer>
                                            <TierBadge $tier={sponsor.tier}>
                                                {sponsor.tier}
                                            </TierBadge>
                                        </BadgeContainer>

                                        {/* Rank Badge */}
                                        <RankBadge>
                                            {sponsor.rank}
                                        </RankBadge>

                                        {/* Logo and Info */}
                                        <CardContent>
                                            <LargeLogo>{sponsor.logo}</LargeLogo>
                                            <SponsorName $dark={isDarkMode}>{sponsor.name}</SponsorName>
                                            <SponsorCategory $dark={isDarkMode}>{sponsor.category}</SponsorCategory>

                                            {/* Stats */}
                                            <StatsContainer>
                                                <StatRow>
                                                    <StatLabel $dark={isDarkMode}>Total sponsored</StatLabel>
                                                    <StatValue $dark={isDarkMode}>{sponsor.totalSponsored}</StatValue>
                                                </StatRow>
                                                <StatRow>
                                                    <StatLabel $dark={isDarkMode}>Events</StatLabel>
                                                    <StatValue $dark={isDarkMode}>{sponsor.events}</StatValue>
                                                </StatRow>
                                                <StatRow>
                                                    <StatLabel $dark={isDarkMode}>People reached</StatLabel>
                                                    <StatValue $dark={isDarkMode}>{sponsor.peopleReached}</StatValue>
                                                </StatRow>
                                            </StatsContainer>

                                            {/* More Info Button */}
                                            <MoreInfoButton
                                                $dark={isDarkMode}
                                                onClick={() =>
                                                    setExpandedCard(expandedCard === sponsor.id ? null : sponsor.id)
                                                }
                                            >
                                                More info
                                                <RotateIcon $expanded={expandedCard === sponsor.id}>
                                                    <ChevronDown size={16} />
                                                </RotateIcon>
                                            </MoreInfoButton>
                                        </CardContent>
                                    </LeaderboardCard>
                                ))}
                            </LeaderboardGrid>
                        )}

                        {/* All Sponsors Section */}
                        {!loading && !error && (
                            <AllSponsorsSection>
                                <SectionHeader>
                                    <SectionTitleIcon>🎁</SectionTitleIcon>
                                    <SectionTitle $dark={isDarkMode}>All Sponsors</SectionTitle>
                                </SectionHeader>

                                <SponsorsList>
                                    {allSponsors.map((sponsor) => (
                                        <SponsorRowCard key={sponsor.id} $dark={isDarkMode}>
                                            <RowContent>
                                                {/* Logo and Info */}
                                                <SponsorInfoGroup>
                                                    <LogoCircle>
                                                        {sponsor.logo}
                                                    </LogoCircle>
                                                    <NameTierGroup>
                                                        <NameRow>
                                                            <RowSponsorName $dark={isDarkMode}>{sponsor.name}</RowSponsorName>
                                                            <RowTierBadge $tier={sponsor.tier}>
                                                                {sponsor.tier}
                                                            </RowTierBadge>
                                                        </NameRow>
                                                        <SponsorCategory $dark={isDarkMode} style={{ margin: 0 }}>{sponsor.category}</SponsorCategory>
                                                    </NameTierGroup>
                                                </SponsorInfoGroup>

                                                {/* Stats */}
                                                <StatsGroup>
                                                    <StatItem>
                                                        <StatItemLabel $dark={isDarkMode}>Sponsored</StatItemLabel>
                                                        <StatValue $dark={isDarkMode}>{sponsor.totalSponsored}</StatValue>
                                                    </StatItem>
                                                    <StatItem>
                                                        <StatItemLabel $dark={isDarkMode}>Events</StatItemLabel>
                                                        <StatValue $dark={isDarkMode}>{sponsor.events}</StatValue>
                                                    </StatItem>
                                                    <StatItem>
                                                        <StatItemLabel $dark={isDarkMode}>Reach</StatItemLabel>
                                                        <StatValue $dark={isDarkMode}>{sponsor.peopleReached}</StatValue>
                                                    </StatItem>

                                                    {/* Send Proposal Button */}
                                                    <SendProposalButton $dark={isDarkMode}>
                                                        <Send size={16} />
                                                        Send Proposal
                                                    </SendProposalButton>
                                                </StatsGroup>
                                            </RowContent>
                                        </SponsorRowCard>
                                    ))}
                                </SponsorsList>
                            </AllSponsorsSection>
                        )}
                    </DashboardContainer>
                </div>
            </div>

            {/* AI Chatbot widget — fixed overlay, sponsor-only */}
            <ChatbotWidget />
        </div>
    );
};

export default SponsorDashboard;