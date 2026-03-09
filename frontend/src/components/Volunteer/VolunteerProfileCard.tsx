import { PencilLine } from 'lucide-react';

interface VolunteerProfileCardProps {
  fullName: string;
  roleLabel: string;
  membershipLabel: string;
  eventsAttended: number;
  communitiesJoined: number;
  profileImageUrl?: string | null;
  onEditImage: () => void;
}

const getInitials = (name: string) => {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return 'V';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

export default function VolunteerProfileCard({
  fullName,
  roleLabel,
  membershipLabel,
  eventsAttended,
  communitiesJoined,
  profileImageUrl,
  onEditImage,
}: VolunteerProfileCardProps) {
  return (
    <section className="bg-white rounded-md shadow-sm border border-slate-100 w-full max-w-[300px] p-10 flex flex-col items-center">
      <div className="relative">
        {profileImageUrl ? (
          <img
            src={profileImageUrl}
            alt={fullName}
            className="w-40 h-40 rounded-full object-cover border border-slate-200"
          />
        ) : (
          <div className="w-40 h-40 rounded-full bg-cyan-500 text-white flex items-center justify-center text-4xl font-bold">
            {getInitials(fullName)}
          </div>
        )}
        <button
          type="button"
          onClick={onEditImage}
          className="absolute bottom-1 -right-8 text-green-600 hover:text-green-700"
          aria-label="Edit profile image"
        >
          <PencilLine size={22} />
        </button>
      </div>

      <div className="w-full mt-10 text-slate-800 space-y-4 text-base">
        <p>{fullName}</p>
        <p>{roleLabel}</p>
        <p>{membershipLabel}</p>
        <p>Events attended - {eventsAttended}</p>
        <p>Communities joined - {communitiesJoined}</p>
      </div>

      <button
        type="button"
        onClick={onEditImage}
        className="mt-12 rounded-full bg-[#04445F] hover:bg-[#03364d] text-white px-8 py-2 text-sm"
      >
        Edit Photo
      </button>
    </section>
  );
}
