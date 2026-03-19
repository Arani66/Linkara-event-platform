import React, { useContext } from 'react';
import styled from 'styled-components';
import { ThemeContext } from '../../App';

// --- Types ---
interface Sponsor {
    id: string;
    name: string;
    category: string;
    tier: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
    logo: string;
    logoUrl: string | null;
    totalSponsored: string;
    events: number;
    peopleReached: string;
    rank?: number;
}

interface SponsorsDisplayViewProps {
    leaderboardSponsors: Sponsor[];
    allSponsors: Sponsor[];
}

// --- Style Helpers & Constants ---
const colors = {
    platinum: { bg: '#7c3aed', border: '#a78bfa' },
    gold: { bg: '#eab308', border: '#facc15' },
    silver: { bg: '#9ca3af', border: '#d1d5db' },
    bronze: { bg: '#ea580c', border: '#f97316' },
    default: { bg: '#d1d5db', border: '#e5e7eb' }
};

const getTierStyles = (tier: string) => {
    switch (tier) {
        case 'Platinum': return colors.platinum;
        case 'Gold': return colors.gold;
        case 'Silver': return colors.silver;
        case 'Bronze': return colors.bronze;
        default: return colors.default;
    }
};

const parseSponsoredAmount = (value?: string) => {
    if (!value) {
        return 0;
    }

    const normalized = value.replace(/[,$]/g, '').trim().toUpperCase();
    const hasMillion = normalized.endsWith('M');
    const hasThousand = normalized.endsWith('K');
    const multiplier = hasMillion ? 1_000_000 : hasThousand ? 1_000 : 1;
    const numberPart = normalized.replace(/[MK]$/, '');
    const parsed = parseFloat(numberPart);

    return Number.isFinite(parsed) ? parsed * multiplier : 0;
};

const toAssetUrl = (rawPath?: string | null): string => {
    const raw = String(rawPath || '').trim();
    if (!raw) return '';

    if (/^https?:\/\//i.test(raw)) {
        try {
            const parsed = new URL(raw);
            if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
                return `${window.location.origin}${parsed.pathname}`;
            }
        } catch {
            // If parsing fails, return the original value.
        }
        return raw;
    }

    const noQuery = raw.split('?')[0].split('#')[0];
    const localPath = noQuery.replace(/\\/g, '/').replace(/^\/+/, '');
    const filename = (localPath.split('/').pop() || '').trim();
    const hasExtension = /\.[a-z0-9]{2,5}$/i.test(filename);
    if (localPath.startsWith('uploads/') && !hasExtension) {
        return '';
    }

    const normalized = raw.replace(/\\/g, '/').replace(/^\/+/, '');
    return `/${normalized}`;
};

// --- Styled Components ---

const Container = styled.div<{ $isDarkMode?: boolean }>`
    width: 100%;
    background-color: ${props => props.$isDarkMode ? '#0f172a' : '#ffffff'};
`;

const HeaderSection = styled.div<{ $isDarkMode?: boolean }>`
    margin-bottom: 3rem;
    text-align: center;
    background: ${props => props.$isDarkMode 
        ? 'linear-gradient(135deg, #1e3a8a 0%, #1a4d2e 100%)' 
        : 'linear-gradient(135deg, #f0f9ff 0%, #f0fdf4 100%)'};
    padding: 3rem 2rem;
    border-radius: 1.25rem;
    border: 1px solid ${props => props.$isDarkMode ? '#1e40af' : '#e0f2fe'};
`;

const HeaderTitleRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin-bottom: 1.25rem;
`;

const TitleIcon = styled.div`
    font-size: 2.75rem;
    animation: bounce 2s infinite;
    
    @keyframes bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-8px); }
    }
`;

const Title = styled.h1`
    font-size: 1.75rem;
    font-weight: 800;
    background: linear-gradient(135deg, #2563eb 0%, #059669 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;

    @media (min-width: 768px) {
        font-size: 2.25rem;
    }
`;

const Subtitle = styled.p<{ $isDarkMode?: boolean }>`
    font-size: 0.95rem;
    color: ${props => props.$isDarkMode ? '#cbd5e1' : '#4b5563'};
    max-width: 56rem;
    margin: 0 auto;
    line-height: 1.6;

    @media (min-width: 768px) {
        font-size: 1.05rem;
    }
`;

const LeaderboardGrid = styled.div`
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
    margin-bottom: 3rem;
    padding: 0 2rem;

    @media (min-width: 768px) {
        grid-template-columns: repeat(2, 1fr);
    }
    @media (min-width: 1024px) {
        grid-template-columns: repeat(3, 1fr);
    }
`;

const LeaderboardCard = styled.div<{ $tier: string; $isDarkMode?: boolean }>`
    position: relative;
    background-color: ${props => props.$isDarkMode ? '#1e293b' : 'white'};
    border-radius: 1rem;
    box-shadow: ${props => props.$isDarkMode 
        ? '0 1px 3px rgba(0, 0, 0, 0.3)' 
        : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'};
    border: 2px solid ${(props: { $tier: string }) => getTierStyles(props.$tier).border};
    padding: 1.5rem;
    transition: transform 0.2s;

    &:hover {
        transform: scale(1.05);
    }
`;

const TierBadge = styled.span<{ $tier: string }>`
    background-color: ${(props: { $tier: string }) => getTierStyles(props.$tier).bg};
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
    width: 5rem;
    height: 5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border-radius: 9999px;

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`;

const SponsorName = styled.h3<{ $isDarkMode?: boolean }>`
    font-size: 1.25rem;
    font-weight: 700;
    color: ${props => props.$isDarkMode ? '#e2e8f0' : '#1f2937'};
    margin-bottom: 0.25rem;
`;

const SponsorCategory = styled.p<{ $isDarkMode?: boolean }>`
    font-size: 0.875rem;
    color: ${props => props.$isDarkMode ? '#94a3b8' : '#6b7280'};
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

const StatLabel = styled.span<{ $isDarkMode?: boolean }>`
    color: ${props => props.$isDarkMode ? '#94a3b8' : '#4b5563'};
`;

const StatValue = styled.span<{ $isDarkMode?: boolean }>`
    font-weight: 600;
    color: ${props => props.$isDarkMode ? '#e2e8f0' : '#1f2937'};
`;

const AllSponsorsSection = styled.div`
    margin-bottom: 1.5rem;
    padding: 0 2rem;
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

const SectionTitle = styled.h2<{ $isDarkMode?: boolean }>`
    font-size: 1.25rem;
    font-weight: 700;
    color: ${props => props.$isDarkMode ? '#f1f5f9' : '#1f2937'};

    @media (min-width: 768px) {
        font-size: 1.5rem;
    }
`;

const SponsorsList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 1rem;
`;

const SponsorRowCard = styled.div<{ $isDarkMode?: boolean }>`
    background: ${props => props.$isDarkMode 
        ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' 
        : 'linear-gradient(135deg, #ffffff 0%, #f9fafb 100%)'};
    border-radius: 0.875rem;
    box-shadow: ${props => props.$isDarkMode 
        ? '0 1px 3px rgba(0, 0, 0, 0.3)' 
        : '0 1px 3px rgba(0, 0, 0, 0.08)'};
    border: 1px solid ${props => props.$isDarkMode ? '#334155' : '#f0f0f0'};
    padding: 1.25rem;
    transition: all 0.3s ease;

    &:hover {
        box-shadow: ${props => props.$isDarkMode 
            ? '0 8px 16px rgba(0, 0, 0, 0.4)' 
            : '0 8px 16px rgba(0, 0, 0, 0.12)'};
        border-color: ${props => props.$isDarkMode ? '#475569' : '#e5e7eb'};
        transform: translateY(-2px);
    }

    @media (min-width: 768px) {
        padding: 1.75rem;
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
    overflow: hidden;

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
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

const RowSponsorName = styled.h3<{ $isDarkMode?: boolean }>`
    font-size: 1.125rem;
    font-weight: 700;
    color: ${props => props.$isDarkMode ? '#f1f5f9' : '#1f2937'};
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
`;

const RowTierBadge = styled.span<{ $tier: string }>`
    background-color: ${(props: { $tier: string }) => getTierStyles(props.$tier).bg};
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

const StatItemLabel = styled.p<{ $isDarkMode?: boolean }>`
    font-size: 0.75rem;
    color: ${props => props.$isDarkMode ? '#94a3b8' : '#6b7280'};
    margin-bottom: 0.25rem;
`;

const StatItemValue = styled.span<{ $isDarkMode?: boolean }>`
    font-weight: 600;
    color: ${props => props.$isDarkMode ? '#e2e8f0' : '#1f2937'};
`;

// --- Component ---
const SponsorsDisplayView: React.FC<SponsorsDisplayViewProps> = ({ leaderboardSponsors, allSponsors }) => {
    const themeContext = useContext(ThemeContext);
    const isDarkMode = themeContext?.isDarkMode ?? false;
    const sortedLeaderboard = [...leaderboardSponsors]
        .sort((a, b) => parseSponsoredAmount(b.totalSponsored) - parseSponsoredAmount(a.totalSponsored))
        .map((sponsor, index) => ({
            ...sponsor,
            rank: index + 1
        }));
    const sortedAllSponsors = [...allSponsors]
        .sort((a, b) => parseSponsoredAmount(b.totalSponsored) - parseSponsoredAmount(a.totalSponsored));

    return (
        <Container $isDarkMode={isDarkMode}>
            {/* Header Section */}
            <HeaderSection $isDarkMode={isDarkMode}>
                <HeaderTitleRow>
                    <TitleIcon>🏆</TitleIcon>
                    <Title>Top Sponsors LeaderBoard</Title>
                </HeaderTitleRow>
                <Subtitle $isDarkMode={isDarkMode}>
                    Celebrating our amazing sponsors who make incredible events possible. Their support helps us
                    bring communities together and create unforgettable experiences
                </Subtitle>
            </HeaderSection>

            {/* Leaderboard Cards */}
            <LeaderboardGrid>
                {sortedLeaderboard.map((sponsor) => (
                    <LeaderboardCard key={sponsor.id} $tier={sponsor.tier} $isDarkMode={isDarkMode}>
                        {/* Tier Badge */}
                        <BadgeContainer>
                            <TierBadge $tier={sponsor.tier}>
                                {sponsor.tier}
                            </TierBadge>
                        </BadgeContainer>

                        {/* Rank Badge */}
                        {sponsor.rank && <RankBadge>{sponsor.rank}</RankBadge>}

                        {/* Logo and Info */}
                        <CardContent>
                            <LargeLogo>
                                {sponsor.logoUrl ? (
                                    <img src={toAssetUrl(sponsor.logoUrl)} alt={sponsor.name} />
                                ) : sponsor.logo}
                            </LargeLogo>
                            <SponsorName $isDarkMode={isDarkMode}>{sponsor.name}</SponsorName>
                            <SponsorCategory $isDarkMode={isDarkMode}>{sponsor.category}</SponsorCategory>

                            {/* Stats */}
                            <StatsContainer>
                                <StatRow>
                                    <StatLabel $isDarkMode={isDarkMode}>Total sponsored</StatLabel>
                                    <StatValue $isDarkMode={isDarkMode}>{sponsor.totalSponsored}</StatValue>
                                </StatRow>
                                <StatRow>
                                    <StatLabel $isDarkMode={isDarkMode}>Events</StatLabel>
                                    <StatValue $isDarkMode={isDarkMode}>{sponsor.events}</StatValue>
                                </StatRow>
                                <StatRow>
                                    <StatLabel $isDarkMode={isDarkMode}>People reached</StatLabel>
                                    <StatValue $isDarkMode={isDarkMode}>{sponsor.peopleReached}</StatValue>
                                </StatRow>
                            </StatsContainer>
                        </CardContent>
                    </LeaderboardCard>
                ))}
            </LeaderboardGrid>

            {/* All Sponsors Section */}
            <AllSponsorsSection>
                <SectionHeader>
                    <SectionTitleIcon>🎁</SectionTitleIcon>
                    <SectionTitle $isDarkMode={isDarkMode}>All Sponsors</SectionTitle>
                </SectionHeader>

                <SponsorsList>
                    {sortedAllSponsors.map((sponsor) => (
                        <SponsorRowCard key={sponsor.id} $isDarkMode={isDarkMode}>
                            <RowContent>
                                {/* Logo and Info */}
                                <SponsorInfoGroup>
                                    <LogoCircle>
                                        {sponsor.logoUrl ? (
                                            <img src={toAssetUrl(sponsor.logoUrl)} alt={sponsor.name} />
                                        ) : sponsor.logo}
                                    </LogoCircle>
                                    <NameTierGroup>
                                        <NameRow>
                                            <RowSponsorName $isDarkMode={isDarkMode}>{sponsor.name}</RowSponsorName>
                                            <RowTierBadge $tier={sponsor.tier}>
                                                {sponsor.tier}
                                            </RowTierBadge>
                                        </NameRow>
                                        <SponsorCategory $isDarkMode={isDarkMode}>{sponsor.category}</SponsorCategory>
                                    </NameTierGroup>
                                </SponsorInfoGroup>

                                {/* Stats */}
                                <StatsGroup>
                                    <StatItem>
                                        <StatItemLabel $isDarkMode={isDarkMode}>Sponsored</StatItemLabel>
                                        <StatItemValue $isDarkMode={isDarkMode}>{sponsor.totalSponsored}</StatItemValue>
                                    </StatItem>
                                    <StatItem>
                                        <StatItemLabel $isDarkMode={isDarkMode}>Events</StatItemLabel>
                                        <StatItemValue $isDarkMode={isDarkMode}>{sponsor.events}</StatItemValue>
                                    </StatItem>
                                    <StatItem>
                                        <StatItemLabel $isDarkMode={isDarkMode}>Reach</StatItemLabel>
                                        <StatItemValue $isDarkMode={isDarkMode}>{sponsor.peopleReached}</StatItemValue>
                                    </StatItem>
                                </StatsGroup>
                            </RowContent>
                        </SponsorRowCard>
                    ))}
                </SponsorsList>
            </AllSponsorsSection>
        </Container>
    );
};

export default SponsorsDisplayView;
