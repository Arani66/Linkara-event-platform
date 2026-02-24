import React, { useState, useContext, useEffect } from 'react';
import styled from 'styled-components';
import { ChevronDown, Send, Plus, Trash2, TrendingUp, TrendingDown, Edit2, X, Eye } from 'lucide-react';
import { ThemeContext } from '../../App';
import SponsorsDisplayView from '../../components/SponsorsDisplayView';
import { adminAPI, AdminSponsor } from '../../api/admin.api';

// --- Types ---
interface Sponsor {
    id: string;
    name: string;
    category: string;
    tier: 'Gold' | 'Silver' | 'Bronze';
    logo: string;
    totalSponsored: string;
    totalSponsoredAmount: number;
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

const sortSponsorsByAmount = (items: Sponsor[]) => {
    return [...items].sort((a, b) => {
        const aAmount = a.totalSponsoredAmount ?? parseSponsoredAmount(a.totalSponsored);
        const bAmount = b.totalSponsoredAmount ?? parseSponsoredAmount(b.totalSponsored);
        return bAmount - aAmount;
    });
};

const addRankToTop3 = (items: Sponsor[]) => {
    return items.map((sponsor, index) => ({
        ...sponsor,
        rank: index < 3 ? index + 1 : undefined
    }));
};

// --- Styled Components ---

const DashboardContainer = styled.div<{ $isDarkMode?: boolean }>`
    width: 100%;
    padding: 1rem;
    background-color: ${props => props.$isDarkMode ? '#0f172a' : '#ffffff'};
    overflow-x: hidden;

    @media (min-width: 768px) {
        padding: 1.5rem;
    }
    @media (min-width: 1024px) {
        padding: 2rem;
    }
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

    @media (max-width: 640px) {
        padding: 2.25rem 1.5rem;
    }
`;

const HeaderTitleRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin-bottom: 1.25rem;
    flex-wrap: wrap;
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
    color: #1f2937;
    background: linear-gradient(135deg, #2563eb 0%, #059669 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    text-align: center;

    @media (min-width: 768px) {
        font-size: 2.25rem;
    }
`;

const Subtitle = styled.p`
    font-size: 0.95rem;
    color: #4b5563;
    max-width: 56rem;
    margin: 0 auto;
    line-height: 1.6;

    @media (min-width: 768px) {
        font-size: 1.05rem;
    }
`;

const ActionButtonsContainer = styled.div`
    display: flex;
    gap: 1rem;
    justify-content: center;
    margin-top: 1.5rem;
    flex-wrap: wrap;

    @media (max-width: 640px) {
        flex-direction: column;
        align-items: stretch;
    }
`;

const AddSponsorButton = styled.button`
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    color: white;
    padding: 0.85rem 2rem;
    border-radius: 0.75rem;
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.95rem;
    font-weight: 600;
    border: none;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);

    @media (max-width: 640px) {
        width: 100%;
        justify-content: center;
    }

    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(37, 99, 235, 0.4);
    }

    &:active {
        transform: translateY(0);
    }
`;

const PreviewButton = styled.button`
    background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
    color: white;
    padding: 0.85rem 2rem;
    border-radius: 0.75rem;
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 0.95rem;
    font-weight: 600;
    border: none;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3);

    @media (max-width: 640px) {
        width: 100%;
        justify-content: center;
    }

    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(124, 58, 237, 0.4);
    }

    &:active {
        transform: translateY(0);
    }
`;

const PreviewModalOverlay = styled.div`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0.7) 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 60;
    padding: 1rem;
    backdrop-filter: blur(4px);
    animation: fadeIn 0.3s ease-out;

    @keyframes fadeIn {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }
`;

const PreviewModalContent = styled.div<{ $isDarkMode?: boolean }>`
    background: ${props => props.$isDarkMode 
        ? 'linear-gradient(135deg, #1a2332 0%, #0f172a 100%)' 
        : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)'};
    border-radius: 1.75rem;
    width: 100%;
    max-width: 1400px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.3), 
                0 0 40px rgba(37, 99, 235, 0.15);
    position: relative;
    border: 1px solid ${props => props.$isDarkMode 
        ? 'rgba(59, 130, 246, 0.2)' 
        : 'rgba(37, 99, 235, 0.1)'};
    animation: slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);

    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    &::-webkit-scrollbar {
        width: 8px;
    }

    &::-webkit-scrollbar-track {
        background: ${props => props.$isDarkMode ? '#0f172a' : '#f1f5f9'};
        border-radius: 1rem;
    }

    &::-webkit-scrollbar-thumb {
        background: ${props => props.$isDarkMode ? '#334155' : '#cbd5e1'};
        border-radius: 1rem;

        &:hover {
            background: ${props => props.$isDarkMode ? '#475569' : '#94a3b8'};
        }
    }
`;

const PreviewCloseButton = styled.button`
    position: fixed;
    top: 1.5rem;
    right: 1.5rem;
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    color: white;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 50%;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    font-size: 1.5rem;
    transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    z-index: 70;
    box-shadow: 0 8px 24px rgba(37, 99, 235, 0.3);
    animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);

    @keyframes popIn {
        0% {
            opacity: 0;
            transform: scale(0.5);
        }
        70% {
            transform: scale(1.1);
        }
        100% {
            opacity: 1;
            transform: scale(1);
        }
    }

    &:hover {
        transform: scale(1.15) rotate(90deg);
        box-shadow: 0 12px 32px rgba(37, 99, 235, 0.4);
    }

    &:active {
        transform: scale(0.95);
    }
`;

const PreviewTitle = styled.div<{ $isDarkMode?: boolean }>`
    padding: 2rem 2rem;
    background: ${props => props.$isDarkMode 
        ? 'linear-gradient(135deg, #1e40af 0%, #1a4d2e 100%)' 
        : 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)'};
    border-bottom: 2px solid ${props => props.$isDarkMode 
        ? 'rgba(59, 130, 246, 0.2)' 
        : 'rgba(37, 99, 235, 0.1)'};
    text-align: center;
    border-radius: 1.75rem 1.75rem 0 0;
`;

const PreviewTitleText = styled.h2<{ $isDarkMode?: boolean }>`
    font-size: 1.75rem;
    font-weight: 800;
    background: ${props => props.$isDarkMode 
        ? 'linear-gradient(135deg, #60a5fa 0%, #34d399 100%)' 
        : 'linear-gradient(135deg, #2563eb 0%, #059669 100%)'};
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin: 0;
    letter-spacing: -0.5px;
`;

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

const SponsorCategory = styled.p<{ $isDarkMode?: boolean }>`
    font-size: 0.875rem;
    color: ${props => props.$isDarkMode ? '#94a3b8' : '#6b7280'};
    margin: 0;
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
    position: relative;
    cursor: pointer;
    transition: opacity 0.2s;

    &:hover {
        opacity: 0.8;
    }
`;

const StatItemLabel = styled.p<{ $isDarkMode?: boolean }>`
    font-size: 0.75rem;
    color: ${props => props.$isDarkMode ? '#94a3b8' : '#6b7280'};
    margin-bottom: 0.25rem;
`;

const StatValue = styled.span<{ $isDarkMode?: boolean }>`
    font-weight: 600;
    color: ${props => props.$isDarkMode ? '#e2e8f0' : '#1f2937'};
`;

const ActionButtonsGroup = styled.div`
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    align-items: center;
`;

const MoneyButton = styled.button<{ $variant: 'increase' | 'decrease' }>`
    background: ${props => props.$variant === 'increase' 
        ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
        : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'};
    color: white;
    padding: 0.6rem 1.2rem;
    border-radius: 0.625rem;
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.8rem;
    font-weight: 600;
    border: none;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.3s ease;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }

    &:active {
        transform: translateY(0);
    }
`;

const DeleteButton = styled.button`
    background-color: #f3f4f6;
    color: #ef4444;
    padding: 0.6rem 1rem;
    border-radius: 0.625rem;
    display: flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.8rem;
    font-weight: 600;
    border: 1.5px solid #fee2e2;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.3s ease;

    &:hover {
        background-color: #fee2e2;
        border-color: #fecaca;
        transform: translateY(-2px);
        box-shadow: 0 2px 8px rgba(239, 68, 68, 0.2);
    }

    &:active {
        transform: translateY(0);
    }
`;

const EditButton = styled.button`
    background-color: #dbeafe;
    color: #2563eb;
    padding: 0.35rem 0.75rem;
    border-radius: 0.5rem;
    font-size: 0.7rem;
    font-weight: 600;
    border: 1.5px solid #93c5fd;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 0.25rem;
    margin-top: 0.4rem;

    &:hover {
        background-color: #bfdbfe;
        border-color: #60a5fa;
        transform: translateY(-1px);
        box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15);
    }

    &:active {
        transform: translateY(0);
    }
`;

const ModalOverlay = styled.div`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 50;
`;

const Modal = styled.div<{ $isDarkMode?: boolean }>`
    background-color: ${props => props.$isDarkMode ? '#0f172a' : 'white'};
    color: ${props => props.$isDarkMode ? '#e5e7eb' : '#111827'};
    border-radius: 1rem;
    padding: 2.5rem;
    max-width: 32rem;
    width: 90%;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    border: 1px solid ${props => props.$isDarkMode ? '#1f2937' : '#f3f4f6'};
`;

const ModalTitle = styled.h3<{ $isDarkMode?: boolean }>`
    font-size: 1.35rem;
    font-weight: 700;
    color: ${props => props.$isDarkMode ? '#f8fafc' : '#1f2937'};
    margin-bottom: 1.25rem;
`;

const FormGroup = styled.div`
    margin-bottom: 1rem;
`;

const Label = styled.label<{ $isDarkMode?: boolean }>`
    display: block;
    font-size: 0.875rem;
    font-weight: 600;
    color: ${props => props.$isDarkMode ? '#cbd5e1' : '#374151'};
    margin-bottom: 0.5rem;
`;

const Input = styled.input<{ $isDarkMode?: boolean }>`
    width: 100%;
    padding: 0.75rem;
    border: 1.5px solid ${props => props.$isDarkMode ? '#334155' : '#e5e7eb'};
    border-radius: 0.625rem;
    font-size: 0.9rem;
    color: ${props => props.$isDarkMode ? '#e5e7eb' : '#111827'};
    background-color: ${props => props.$isDarkMode ? '#0a101c' : '#ffffff'};
    transition: all 0.3s ease;

    &::placeholder {
        color: ${props => props.$isDarkMode ? '#94a3b8' : '#9ca3af'};
    }

    &:focus {
        outline: none;
        border-color: ${props => props.$isDarkMode ? '#475569' : '#2563eb'};
        background-color: ${props => props.$isDarkMode ? '#0a101c' : '#ffffff'};
        box-shadow: ${props => props.$isDarkMode ? 'none' : '0 0 0 4px rgba(37, 99, 235, 0.1)'};
    }
`;

const Select = styled.select<{ $isDarkMode?: boolean }>`
    width: 100%;
    padding: 0.75rem;
    border: 1.5px solid ${props => props.$isDarkMode ? '#334155' : '#e5e7eb'};
    border-radius: 0.625rem;
    font-size: 0.9rem;
    transition: all 0.3s ease;
    color: ${props => props.$isDarkMode ? '#e5e7eb' : '#111827'};
    background-color: ${props => props.$isDarkMode ? '#0b1220' : '#ffffff'};

    &:focus {
        outline: none;
        border-color: #2563eb;
        box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
    }
`;

const ModalButtonGroup = styled.div`
    display: flex;
    gap: 0.75rem;
    margin-top: 2rem;
`;

const ModalButton = styled.button<{ $variant: 'primary' | 'secondary' }>`
    flex: 1;
    padding: 0.85rem;
    border-radius: 0.625rem;
    font-weight: 600;
    font-size: 0.95rem;
    border: ${props => props.$variant === 'primary' ? 'none' : '1.5px solid #e5e7eb'};
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;

    ${props => props.$variant === 'primary' ? `
        background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
        color: white;
        box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
        }
    ` : `
        background-color: #f9fafb;
        color: #374151;

        &:hover {
            background-color: #f3f4f6;
            border-color: #d1d5db;
        }
    `}

    &:active {
        transform: translateY(0);
    }
`;

const MoneyModalInput = styled(Input)`
    font-size: 1rem;
`;

// --- Component ---
const AdminSponsorsPage = () => {
    const themeContext = useContext(ThemeContext);
    const isDarkMode = themeContext?.isDarkMode ?? false;

    // Default 5 sponsors (IDs match database)
    const defaultSponsors: Sponsor[] = [
        {
            id: '3',
            name: 'WS02',
            category: 'Technology',
            tier: 'Gold',
            logo: '🔶',
            totalSponsored: '$1.8M',
            totalSponsoredAmount: 1800000,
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
            totalSponsoredAmount: 1800000,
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
            totalSponsoredAmount: 1800000,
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
            totalSponsoredAmount: 450000,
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
            totalSponsoredAmount: 450000,
            events: 12,
            peopleReached: '350K'
        }
    ];

    const defaultSponsorsSorted = addRankToTop3(sortSponsorsByAmount(defaultSponsors));
    const [sponsors, setSponsors] = useState<Sponsor[]>(defaultSponsorsSorted);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Function to fetch sponsors from API
    const fetchSponsors = async () => {
        try {
            console.log('🔄 Fetching sponsors from API...');
            const data = await adminAPI.getSponsors();
            console.log('✅ Raw API response:', data);
            
            if (!data || !Array.isArray(data)) {
                console.error('❌ Invalid API response format. Expected array, got:', typeof data, data);
                console.log('⚠️ Using default sponsors as fallback');
                setSponsors(defaultSponsorsSorted);
                return;
            }

            // Transform API data to UI format
            const transformedData = data.map((sponsor: AdminSponsor) => ({
                id: sponsor.id.toString(),
                name: sponsor.company_name,
                category: 'Technology',
                tier: (sponsor.tier.charAt(0).toUpperCase() + sponsor.tier.slice(1)) as 'Gold' | 'Silver' | 'Bronze',
                logo: '🏢',
                totalSponsored: `$${(Number(sponsor.total_sponsored_amount) / 1000000).toFixed(1)}M`,
                totalSponsoredAmount: Number(sponsor.total_sponsored_amount),
                events: sponsor.events,
                peopleReached: sponsor.people_reached
            }));
            
            console.log('🎯 Transformed data:', transformedData);
            console.log('📊 Number of sponsors fetched:', transformedData.length);
            
            // Only update if we got data from API
            if (transformedData.length > 0) {
                console.log('💾 Setting sponsors state with fresh data...');
                setSponsors(addRankToTop3(sortSponsorsByAmount(transformedData)));
                console.log('✅ State updated successfully');
            } else {
                console.warn('⚠️ No sponsors returned from API - using defaults');
                setSponsors(defaultSponsorsSorted);
            }
        } catch (err) {
            console.error('❌ Failed to fetch sponsors:', err);
            console.error('Error details:', {
                message: (err as any).message,
                status: (err as any).response?.status,
                data: (err as any).response?.data
            });
            console.log('⚠️ API fetch failed - keeping current data (defaults)');
            // Keep current data or show defaults
        }
    };

    // Fetch sponsors on mount
    useEffect(() => {
        const initLoad = async () => {
            try {
                setLoading(true);
                setError(null);
                await fetchSponsors();
            } finally {
                setLoading(false);
            }
        };

        initLoad();
    }, []);

    const [showAddModal, setShowAddModal] = useState(false);
    const [showMoneyModal, setShowMoneyModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [selectedSponsor, setSelectedSponsor] = useState<Sponsor | null>(null);
    const [moneyAction, setMoneyAction] = useState<'increase' | 'decrease'>('increase');
    const [moneyAmount, setMoneyAmount] = useState('');
    const [editFieldType, setEditFieldType] = useState<'events' | 'reach'>('events');
    const [editFieldValue, setEditFieldValue] = useState('');

    const [newSponsor, setNewSponsor] = useState({
        name: '',
        category: '',
        tier: 'Bronze' as const,
        logo: '🎁',
        events: 0,
        peopleReached: '0'
    });

    const handleAddSponsor = () => {
        if (newSponsor.name && newSponsor.category) {
            const sponsor: Sponsor = {
                id: Math.random().toString(36).substr(2, 9),
                ...newSponsor,
                totalSponsored: '$0',
                totalSponsoredAmount: 0
            };
            setSponsors((prev) => addRankToTop3(sortSponsorsByAmount([...prev, sponsor])));
            setNewSponsor({
                name: '',
                category: '',
                tier: 'Bronze',
                logo: '🎁',
                events: 0,
                peopleReached: '0'
            });
            setShowAddModal(false);
        }
    };

    const handleDeleteSponsor = (id: string) => {
        setSponsors((prev) => addRankToTop3(sortSponsorsByAmount(prev.filter(s => s.id !== id))));
    };

    const handleMoneySubmit = () => {
        if (selectedSponsor && moneyAmount) {
            const amount = parseFloat(moneyAmount);
            if (isNaN(amount)) return;

            const baseAmount = Number(selectedSponsor.totalSponsoredAmount) || 0;
            const newAmount =
                moneyAction === 'increase'
                    ? baseAmount + amount
                    : Math.max(0, baseAmount - amount);

            console.log('💰 Updating amount:', {
                sponsorId: selectedSponsor.id,
                oldAmount: selectedSponsor.totalSponsoredAmount,
                newAmount: newAmount
            });

            // Update local state optimistically
            setSponsors((prev) => addRankToTop3(sortSponsorsByAmount(prev.map(s => {
                if (s.id === selectedSponsor.id) {
                    return {
                        ...s,
                        totalSponsoredAmount: newAmount,
                        totalSponsored: `$${(newAmount / 1000000).toFixed(1)}M`
                    };
                }
                return s;
            }))));

            // Persist to backend and refetch
            const updatePromise = adminAPI.updateSponsor(parseInt(selectedSponsor.id), {
                total_sponsored_amount: newAmount
            });
            
            console.log('📡 API call initiated:', {
                endpoint: `/admin/sponsors/${selectedSponsor.id}`,
                method: 'PUT',
                data: { total_sponsored_amount: newAmount }
            });

            updatePromise.then((response) => {
                console.log('✅ API updated successfully:', response);
                console.log('🔄 Re-fetching all sponsors from database...');
                // Refetch to ensure we have latest data
                return fetchSponsors();
            }).then(() => {
                console.log('✅ Sponsors refetched after update');
            }).catch((err) => {
                console.error('❌ Failed to update sponsor:', err);
                console.error('Error details:', {
                    message: (err as any)?.message,
                    status: (err as any)?.status,
                    data: (err as any)?.data
                });
                setError('Failed to save changes: ' + ((err as any)?.message || 'Unknown error'));
                // Revert local change on error by refetching from database
                console.log('🔄 Refetching to revert local changes...');
                fetchSponsors();
            });

            setMoneyAmount('');
            setShowMoneyModal(false);
            setSelectedSponsor(null);
        }
    };

    const openMoneyModal = (sponsor: Sponsor, action: 'increase' | 'decrease') => {
        setSelectedSponsor(sponsor);
        setMoneyAction(action);
        setShowMoneyModal(true);
    };

    const handleEditField = () => {
        if (selectedSponsor && editFieldValue) {
            console.log('✏️ Editing field:', {
                sponsorId: selectedSponsor.id,
                fieldType: editFieldType,
                oldValue: editFieldType === 'events' ? selectedSponsor.events : selectedSponsor.peopleReached,
                newValue: editFieldValue
            });

            // Update local state optimistically
            setSponsors((prev) => addRankToTop3(sortSponsorsByAmount(prev.map(s => {
                if (s.id === selectedSponsor.id) {
                    if (editFieldType === 'events') {
                        const newEvents = parseInt(editFieldValue) || 0;
                        return {
                            ...s,
                            events: newEvents
                        };
                    } else if (editFieldType === 'reach') {
                        return {
                            ...s,
                            peopleReached: editFieldValue
                        };
                    }
                }
                return s;
            }))));

            // Persist to backend and refetch
            const updateData: any = {};
            if (editFieldType === 'events') {
                updateData.events = parseInt(editFieldValue) || 0;
            } else if (editFieldType === 'reach') {
                updateData.people_reached = editFieldValue;
            }

            console.log('📡 API call initiated:', {
                endpoint: `/admin/sponsors/${selectedSponsor.id}`,
                method: 'PUT',
                data: updateData
            });

            adminAPI.updateSponsor(parseInt(selectedSponsor.id), updateData).then((response) => {
                console.log('✅ API updated successfully:', response);
                console.log('🔄 Re-fetching all sponsors from database...');
                // Refetch to ensure we have latest data
                return fetchSponsors();
            }).then(() => {
                console.log('✅ Sponsors refetched after update');
            }).catch((err) => {
                console.error('❌ Failed to update sponsor:', err);
                console.error('Error details:', {
                    message: (err as any)?.message,
                    status: (err as any)?.status,
                    data: (err as any)?.data
                });
                setError('Failed to save changes: ' + ((err as any)?.message || 'Unknown error'));
                // Revert on error
                console.log('🔄 Refetching to revert local changes...');
                fetchSponsors();
            });

            setEditFieldValue('');
            setShowEditModal(false);
            setSelectedSponsor(null);
        }
    };

    const openEditModal = (sponsor: Sponsor, fieldType: 'events' | 'reach') => {
        setSelectedSponsor(sponsor);
        setEditFieldType(fieldType);
        setEditFieldValue(fieldType === 'events' ? sponsor.events.toString() : sponsor.peopleReached);
        setShowEditModal(true);
    };

    return (
        <DashboardContainer $isDarkMode={isDarkMode}>
            {/* Header Section */}
            <HeaderSection $isDarkMode={isDarkMode}>
                <HeaderTitleRow>
                    <TitleIcon>🤝</TitleIcon>
                    <Title>Sponsors Management</Title>
                </HeaderTitleRow>
                <Subtitle>
                    Manage all sponsors, track their contributions, and update sponsorship amounts for your events
                </Subtitle>
                <ActionButtonsContainer>
                    <AddSponsorButton onClick={() => setShowAddModal(true)}>
                        <Plus size={16} />
                        Add New Sponsor
                    </AddSponsorButton>
                    <PreviewButton onClick={() => setShowPreview(true)}>
                        <Eye size={16} />
                        Preview User View
                    </PreviewButton>
                </ActionButtonsContainer>
            </HeaderSection>

            {/* All Sponsors Section */}
            <AllSponsorsSection>
                <SectionHeader>
                    <SectionTitleIcon>📋</SectionTitleIcon>
                    <SectionTitle $isDarkMode={isDarkMode}>All Sponsors ({sponsors.length})</SectionTitle>
                </SectionHeader>

                <SponsorsList>
                    {sponsors.map((sponsor) => (
                        <SponsorRowCard key={sponsor.id} $isDarkMode={isDarkMode}>
                            <RowContent>
                                {/* Logo and Info */}
                                <SponsorInfoGroup>
                                    <LogoCircle>
                                        {sponsor.logo}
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
                                        <StatValue $isDarkMode={isDarkMode}>{sponsor.totalSponsored}</StatValue>
                                    </StatItem>
                                    <StatItem onClick={() => openEditModal(sponsor, 'events')}>
                                        <StatItemLabel $isDarkMode={isDarkMode}>Events</StatItemLabel>
                                        <StatValue $isDarkMode={isDarkMode}>{sponsor.events}</StatValue>
                                        <EditButton onClick={(e) => { e.stopPropagation(); openEditModal(sponsor, 'events'); }}>
                                            Edit
                                        </EditButton>
                                    </StatItem>
                                    <StatItem onClick={() => openEditModal(sponsor, 'reach')}>
                                        <StatItemLabel $isDarkMode={isDarkMode}>Reach</StatItemLabel>
                                        <StatValue $isDarkMode={isDarkMode}>{sponsor.peopleReached}</StatValue>
                                        <EditButton onClick={(e) => { e.stopPropagation(); openEditModal(sponsor, 'reach'); }}>
                                            Edit
                                        </EditButton>
                                    </StatItem>

                                    {/* Action Buttons */}
                                    <ActionButtonsGroup>
                                        <MoneyButton
                                            $variant="increase"
                                            onClick={() => openMoneyModal(sponsor, 'increase')}
                                        >
                                            <TrendingUp size={14} />
                                            Increase
                                        </MoneyButton>
                                        <MoneyButton
                                            $variant="decrease"
                                            onClick={() => openMoneyModal(sponsor, 'decrease')}
                                        >
                                            <TrendingDown size={14} />
                                            Decrease
                                        </MoneyButton>
                                        <DeleteButton onClick={() => handleDeleteSponsor(sponsor.id)}>
                                            <Trash2 size={14} />
                                            Delete
                                        </DeleteButton>
                                    </ActionButtonsGroup>
                                </StatsGroup>
                            </RowContent>
                        </SponsorRowCard>
                    ))}
                </SponsorsList>
            </AllSponsorsSection>

            {/* Add Sponsor Modal */}
            {showAddModal && (
                <ModalOverlay onClick={() => setShowAddModal(false)}>
                    <Modal $isDarkMode={isDarkMode} onClick={(e) => e.stopPropagation()}>
                        <ModalTitle $isDarkMode={isDarkMode}>Add New Sponsor</ModalTitle>
                        <FormGroup>
                            <Label $isDarkMode={isDarkMode}>Sponsor Name *</Label>
                            <Input
                                $isDarkMode={isDarkMode}
                                type="text"
                                placeholder="e.g., Tech Corp"
                                value={newSponsor.name}
                                onChange={(e) => setNewSponsor({ ...newSponsor, name: e.target.value })}
                            />
                        </FormGroup>
                        <FormGroup>
                            <Label $isDarkMode={isDarkMode}>Category *</Label>
                            <Input
                                $isDarkMode={isDarkMode}
                                type="text"
                                placeholder="e.g., Technology"
                                value={newSponsor.category}
                                onChange={(e) => setNewSponsor({ ...newSponsor, category: e.target.value })}
                            />
                        </FormGroup>
                        <FormGroup>
                            <Label $isDarkMode={isDarkMode}>Tier</Label>
                            <Select
                                $isDarkMode={isDarkMode}
                                value={newSponsor.tier}
                                onChange={(e) => setNewSponsor({ ...newSponsor, tier: e.target.value as any })}
                            >
                                <option value="Bronze">Bronze</option>
                                <option value="Silver">Silver</option>
                                <option value="Gold">Gold</option>
                            </Select>
                        </FormGroup>
                        <FormGroup>
                            <Label $isDarkMode={isDarkMode}>Logo Emoji</Label>
                            <Input
                                $isDarkMode={isDarkMode}
                                type="text"
                                placeholder="🎁"
                                value={newSponsor.logo}
                                onChange={(e) => setNewSponsor({ ...newSponsor, logo: e.target.value })}
                                maxLength={2}
                            />
                        </FormGroup>
                        <ModalButtonGroup>
                            <ModalButton $variant="secondary" onClick={() => setShowAddModal(false)}>
                                Cancel
                            </ModalButton>
                            <ModalButton $variant="primary" onClick={handleAddSponsor}>
                                Add Sponsor
                            </ModalButton>
                        </ModalButtonGroup>
                    </Modal>
                </ModalOverlay>
            )}

            {/* Money Modal */}
            {showMoneyModal && selectedSponsor && (
                <ModalOverlay onClick={() => setShowMoneyModal(false)}>
                    <Modal $isDarkMode={isDarkMode} onClick={(e) => e.stopPropagation()}>
                        <ModalTitle $isDarkMode={isDarkMode}>
                            {moneyAction === 'increase' ? 'Increase' : 'Decrease'} Sponsorship Amount
                        </ModalTitle>
                        <p style={{ color: isDarkMode ? '#94a3b8' : '#4b5563', marginBottom: '1rem', fontSize: '0.875rem' }}>
                            Sponsor: <strong>{selectedSponsor.name}</strong>
                        </p>
                        <FormGroup>
                            <Label $isDarkMode={isDarkMode}>Amount ($)</Label>
                            <MoneyModalInput
                                $isDarkMode={isDarkMode}
                                type="number"
                                placeholder="0.00"
                                value={moneyAmount}
                                onChange={(e) => setMoneyAmount(e.target.value)}
                                min="0"
                                step="1000"
                            />
                        </FormGroup>
                        <ModalButtonGroup>
                            <ModalButton $variant="secondary" onClick={() => setShowMoneyModal(false)}>
                                Cancel
                            </ModalButton>
                            <ModalButton $variant="primary" onClick={handleMoneySubmit}>
                                {moneyAction === 'increase' ? 'Increase' : 'Decrease'}
                            </ModalButton>
                        </ModalButtonGroup>
                    </Modal>
                </ModalOverlay>
            )}

            {/* Edit Field Modal */}
            {showEditModal && selectedSponsor && (
                <ModalOverlay onClick={() => setShowEditModal(false)}>
                    <Modal $isDarkMode={isDarkMode} onClick={(e) => e.stopPropagation()}>
                        <ModalTitle $isDarkMode={isDarkMode}>
                            Edit {editFieldType === 'events' ? 'Events' : 'Reach'}
                        </ModalTitle>
                        <p style={{ color: isDarkMode ? '#94a3b8' : '#4b5563', marginBottom: '1rem', fontSize: '0.875rem' }}>
                            Sponsor: <strong>{selectedSponsor.name}</strong>
                        </p>
                        <FormGroup>
                            <Label $isDarkMode={isDarkMode}>
                                {editFieldType === 'events' ? 'Number of Events' : 'People Reached'}
                            </Label>
                            <Input
                                $isDarkMode={isDarkMode}
                                type={editFieldType === 'events' ? 'number' : 'text'}
                                placeholder={editFieldType === 'events' ? '0' : 'e.g., 350K'}
                                value={editFieldValue}
                                onChange={(e) => setEditFieldValue(e.target.value)}
                                min={editFieldType === 'events' ? '0' : undefined}
                            />
                        </FormGroup>
                        <ModalButtonGroup>
                            <ModalButton $variant="secondary" onClick={() => setShowEditModal(false)}>
                                Cancel
                            </ModalButton>
                            <ModalButton $variant="primary" onClick={handleEditField}>
                                Update
                            </ModalButton>
                        </ModalButtonGroup>
                    </Modal>
                </ModalOverlay>
            )}

            {/* Preview Modal */}
            {showPreview && (
                <PreviewModalOverlay onClick={() => setShowPreview(false)}>
                    <PreviewModalContent $isDarkMode={isDarkMode} onClick={(e) => e.stopPropagation()}>
                        <PreviewTitle>
                            <PreviewTitleText>User View - How Sponsors Are Displayed</PreviewTitleText>
                        </PreviewTitle>
                        <SponsorsDisplayView 
                            leaderboardSponsors={sponsors.slice(0, 3)} 
                            allSponsors={sponsors.slice(3)}
                        />
                    </PreviewModalContent>
                    <PreviewCloseButton onClick={() => setShowPreview(false)}>
                        ✕
                    </PreviewCloseButton>
                </PreviewModalOverlay>
            )}
        </DashboardContainer>
    );
};

export default AdminSponsorsPage;
