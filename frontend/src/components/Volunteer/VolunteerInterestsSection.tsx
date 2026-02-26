interface VolunteerInterestsSectionProps {
  interests: string[];
  onEditInterests: () => void;
}

export default function VolunteerInterestsSection({ interests, onEditInterests }: VolunteerInterestsSectionProps) {
  return (
    <section>
      <h2 className="text-[#04445F] font-semibold text-2xl mb-6">Interests</h2>
      <div className="flex flex-wrap gap-4 max-w-3xl">
        {interests.map((interest) => (
          <span
            key={interest}
            className="border border-slate-300 bg-slate-50 text-slate-700 rounded-md px-4 py-2 text-sm"
          >
            {interest}
          </span>
        ))}
      </div>
      <button
        type="button"
        onClick={onEditInterests}
        className="mt-6 rounded-full border border-green-500 text-green-600 hover:bg-green-50 px-8 py-2 text-sm"
      >
        Edit Interests
      </button>
    </section>
  )
}
