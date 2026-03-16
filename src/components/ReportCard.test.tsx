import { render, screen } from '@testing-library/react';
import ReportCard from './ReportCard';
import { describe, it, expect } from 'vitest';

describe('ReportCard Component', () => {
  it('renders low risk correctly', () => {
    render(
        <ReportCard title="Test Risk" score={0.10} />
    );
    expect(screen.getByText('Test Risk')).toBeInTheDocument();
    expect(screen.getByText('10%')).toBeInTheDocument();
    expect(screen.getByText('Low')).toBeInTheDocument();
  });

  it('renders high risk correctly', () => {
    render(
        <ReportCard title="High Risk" score={0.85} />
    );
    expect(screen.getByText('85%')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
  });
});
