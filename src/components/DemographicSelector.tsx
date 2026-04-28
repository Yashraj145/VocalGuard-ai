import React from 'react';
import { Users } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface DemographicSelectorProps {
  ageGroup: string;
  setAgeGroup: (val: string) => void;
  gender: string;
  setGender: (val: string) => void;
  accentRegion: string;
  setAccentRegion: (val: string) => void;
}

const AGE_GROUPS = [
  { value: '', label: 'Prefer not to say' },
  { value: '18-30', label: '18–30' },
  { value: '31-50', label: '31–50' },
  { value: '51-70', label: '51–70' },
  { value: '70+', label: '70+' },
];

const GENDERS = [
  { value: '', label: 'Prefer not to say' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

const ACCENT_REGIONS = [
  { value: '', label: 'Prefer not to say' },
  { value: 'north_american', label: 'North American' },
  { value: 'british', label: 'British' },
  { value: 'south_asian', label: 'South Asian' },
  { value: 'east_asian', label: 'East Asian' },
  { value: 'european', label: 'European' },
  { value: 'african', label: 'African' },
  { value: 'middle_eastern', label: 'Middle Eastern' },
  { value: 'other', label: 'Other' },
];

const selectClasses = "w-full bg-black/30 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors appearance-none cursor-pointer";

const DemographicSelector: React.FC<DemographicSelectorProps> = ({
  ageGroup, setAgeGroup,
  gender, setGender,
  accentRegion, setAccentRegion,
}) => {
  return (
    <div className="bg-surface/50 border border-gray-800 rounded-2xl p-4 w-full">
      <div className="flex items-center gap-2 mb-3">
        <Users className="w-4 h-4 text-violet-400" />
        <h4 className="text-sm font-semibold text-white">Demographic Info</h4>
        <span className="text-xs text-gray-500">(optional — for fairness auditing only)</span>
      </div>
      <p className="text-xs text-gray-500 mb-3">
        This data is never used to influence the prediction. It is only used to audit the model for bias.
      </p>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Age Group</label>
          <select value={ageGroup} onChange={e => setAgeGroup(e.target.value)} className={selectClasses}>
            {AGE_GROUPS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Gender</label>
          <select value={gender} onChange={e => setGender(e.target.value)} className={selectClasses}>
            {GENDERS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Accent Region</label>
          <select value={accentRegion} onChange={e => setAccentRegion(e.target.value)} className={selectClasses}>
            {ACCENT_REGIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
};

export default DemographicSelector;
