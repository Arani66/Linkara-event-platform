import { useState } from 'react';

type EducationalInstituteProps = {
  filter: string;
  setFilter: React.Dispatch<React.SetStateAction<string>>;
};

function EducationalInstitute({ filter, setFilter }: EducationalInstituteProps) {
  return (
  <form className="max-w-sm mx-auto">
  
  <select id="countries" className="block w-full px-3 py-2.5 bg-neutral-secondary-medium border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand shadow-xs placeholder:text-body" value={filter} onChange={(e) => setFilter(e.target.value)}>
    <option selected>School/University</option>
    <option value="IIT">IIT</option>
    <option value="SLIIT">SLIIT</option>
    <option value="FR">University of Peradeniya</option>
    <option value="DE">University of Moratuwa</option>
  </select>
  </form>
  );
}

function ClubAndSociety({ filter, setFilter }: EducationalInstituteProps){
  return (
  <form className="max-w-sm mx-auto">
  
  <select className="block w-full px-3 py-2.5 bg-neutral-secondary-medium border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand shadow-xs placeholder:text-body" value={filter} onChange={(e) => setFilter(e.target.value)}>
    <option selected>Club and Society</option>
    <option value="IEEE">IEEE</option>
    <option value="IET">IET</option>
    <option value="Rotaract">Rotaract</option>
    <option value="Student Union">Student Union</option>
  </select>
  </form>
    
  );
}
function Category({ filter, setFilter }: EducationalInstituteProps){
  return (
  <form className="max-w-sm mx-auto">
  
  <select id="countries" className="block w-full px-3 py-2.5 bg-neutral-secondary-medium border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand shadow-xs placeholder:text-body" value={filter} onChange={(e) => setFilter(e.target.value)}>
    <option selected>Category</option>
    <option value="Music">Music</option>
    <option value="Dance">Dance</option>
    <option value="FR">Sports</option>
    <option value="DE">Tech</option>
  </select>
  </form>
    
  );
}

function Filter() {
  const [filter, setFilter] = useState<string>('');
  return (
    <div className="
    min-h-screen
    flex
    flex-col
    items-center
    justify-center
    gap-4
    p-4
    sm:p-6
    md:p-10
    ">
      <label  className="block mb-2.5 text-sm font-medium text-heading">Select an option</label>
      <EducationalInstitute filter={filter} setFilter={setFilter} />
      <ClubAndSociety filter={filter} setFilter={setFilter} />
      <Category filter={filter} setFilter={setFilter} />  
    </div>

  );
}
export default Filter;