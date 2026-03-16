import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Header from './Header';
import { describe, it, expect } from 'vitest';

describe('Header Component', () => {
  it('renders VocalGuard branding', () => {
    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );
    expect(screen.getByText(/VocalGuard/i)).toBeInTheDocument();
  });
});
