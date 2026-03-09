import React from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import RiskBadge from '../components/ui/RiskBadge';
import { VocalGuardAnalysisResponse } from '../api/mockApi';
import { Calendar, ArrowRight } from 'lucide-react';

interface HistoryScreenProps {
  onViewHistoryItem: (item: VocalGuardAnalysisResponse) => void;
}

// Mock history data
const mockHistory: VocalGuardAnalysisResponse[] = [
  {
    copd_risk: { level: 'Low', confidence: 85.2, reason: 'No significant breathy speech.' },
    anxiety_risk: { level: 'Moderate', confidence: 68.1, reason: 'Slightly elevated pitch variability.' },
    parkinsons_risk: { level: 'Low', confidence: 92.5, reason: 'Voice characteristics within typical ranges.' },
    depression_risk: { level: 'Low', confidence: 78.9, reason: 'Normal speech energy and intonation.' },
    features_used: { mfcc_mean: [], pitch_variation: 2.1, energy: 0.6, jitter: 1.2, shimmer: 1.5, formants: [800, 1200, 2500] },
  },
  {
    copd_risk: { level: 'Moderate', confidence: 72.0, reason: 'Detected some breathy speech.' },
    anxiety_risk: { level: 'Low', confidence: 90.5, reason: 'Stable pitch and normal rhythm.' },
    parkinsons_risk: { level: 'High', confidence: 75.8, reason: 'Reduced pitch variability and monotonic tone.' },
    depression_risk: { level: 'Moderate', confidence: 65.0, reason: 'Reduced vocal range and flat intonation.' },
    features_used: { mfcc_mean: [], pitch_variation: 1.5, energy: 0.4, jitter: 2.5, shimmer: 2.0, formants: [750, 1100, 2300] },
  },
  {
    copd_risk: { level: 'Low', confidence: 91.0, reason: 'No significant breathy speech.' },
    anxiety_risk: { level: 'Low', confidence: 88.0, reason: 'Stable pitch and normal rhythm.' },
    parkinsons_risk: { level: 'Low', confidence: 95.0, reason: 'Voice characteristics within typical ranges.' },
    depression_risk: { level: 'Low', confidence: 89.0, reason: 'Normal speech energy and intonation.' },
    features_used: { mfcc_mean: [], pitch_variation: 1.8, energy: 0.7, jitter: 1.0, shimmer: 1.2, formants: [820, 1250, 2600] },
  },
];

const HistoryScreen: React.FC<HistoryScreenProps> = ({ onViewHistoryItem }) => {
  return (
    <div className="flex flex-col items-center w-full h-full animate-fade-in">
      <h2 className="text-3xl font-bold text-text mb-8">Your Assessment History</h2>

      {mockHistory.length === 0 ? (
        <Card className="w-full max-w-md p-8 text-center">
          <Calendar className="mx-auto mb-4 text-primary" size={48} />
          <p className="text-textSecondary text-lg">No past assessments found.</p>
          <p className="text-textSecondary mt-2">Start a new assessment to build your history!</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 w-full max-w-3xl">
          {mockHistory.map((item, index) => (
            <Card key={index} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center hover:shadow-lg transition-shadow duration-300">
              <div className="flex-grow mb-4 md:mb-0">
                <p className="text-textSecondary text-sm mb-2 flex items-center">
                  <Calendar size={16} className="mr-2 text-primary" />
                  {new Date(Date.now() - index * 86400000 * 5).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
                <div className="flex flex-wrap gap-2">
                  <RiskBadge level={item.copd_risk.level} className="text-xs" />
                  <RiskBadge level={item.anxiety_risk.level} className="text-xs" />
                  <RiskBadge level={item.parkinsons_risk.level} className="text-xs" />
                  <RiskBadge level={item.depression_risk.level} className="text-xs" />
                </div>
                <p className="text-text mt-3 text-base">
                  Overall: <span className="font-semibold">
                    {item.copd_risk.level === 'High' || item.anxiety_risk.level === 'High' || item.parkinsons_risk.level === 'High' || item.depression_risk.level === 'High' ? 'High Risk' :
                      item.copd_risk.level === 'Moderate' || item.anxiety_risk.level === 'Moderate' || item.parkinsons_risk.level === 'Moderate' || item.depression_risk.level === 'Moderate' ? 'Moderate Risk' : 'Low Risk'}
                  </span>
                </p>
              </div>
              <Button onClick={() => onViewHistoryItem(item)} variant="secondary" size="sm" className="flex items-center">
                View Full Report
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryScreen;
