import React from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { ArrowRight, Mic, History, HeartPulse } from 'lucide-react';

interface HomeScreenProps {
  onStartAssessment: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onStartAssessment }) => {
  // Mock data for recent health checks
  const recentChecks = [
    { id: 1, date: '2024-07-20', summary: 'COPD: Low, Anxiety: Low' },
    { id: 2, date: '2024-07-15', summary: 'Parkinson\'s: Moderate, Depression: Low' },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full w-full animate-fade-in">
      <div className="text-center mb-8 px-4">
        <h2 className="text-4xl font-bold text-text mb-4 leading-tight">
          Your Voice, Your Health.
          <br />
          <span className="text-primary">VocalGuard.</span>
        </h2>
        <p className="text-textSecondary text-lg max-w-xl mx-auto">
          Unlock insights into your well-being through advanced AI voice analysis for COPD, Anxiety, Parkinson's, and Depression.
        </p>
      </div>

      <Button
        onClick={onStartAssessment}
        className="px-8 py-4 text-xl font-semibold rounded-lg shadow-button hover:scale-105 transition-transform duration-300 ease-out flex items-center justify-center group"
      >
        <Mic className="mr-3 h-6 w-6 group-hover:animate-pulse-dark" />
        Start New Assessment
        <ArrowRight className="ml-3 h-5 w-5 group-hover:translate-x-1 transition-transform duration-200" />
      </Button>

      <div className="mt-12 w-full max-w-2xl px-4">
        <h3 className="text-2xl font-semibold text-text mb-4 flex items-center">
          <History className="mr-2 text-primary" size={24} />
          Recent Health Checks
        </h3>
        {recentChecks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentChecks.map((check) => (
              <Card key={check.id} className="p-5 flex flex-col justify-between hover:shadow-lg transition-shadow duration-300">
                <p className="text-textSecondary text-sm mb-2">{check.date}</p>
                <p className="text-text font-medium text-lg">{check.summary}</p>
                <div className="flex justify-end mt-4">
                  <Button variant="secondary" size="sm" className="flex items-center">
                    View Details
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-6 text-center text-textSecondary">
            <HeartPulse className="mx-auto mb-4 text-primary" size={48} />
            <p>No recent assessments found. Start your first one now!</p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default HomeScreen;
