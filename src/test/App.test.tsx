import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

describe('App Integration & Navigation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the Homepage first and navigates to 01. Foundations on CTA click', () => {
    render(<App />);
    expect(
      screen.getByText(/Master System Design Visually/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Start Learning: 01\. Foundations/i }));

    expect(screen.getByRole('heading', { name: 'Latency & Throughput' })).toBeInTheDocument();
    expect(screen.getByText(/STEP 1 \/ 2/i)).toBeInTheDocument();
  });

  it('switches language between EN and ID across menus and lesson content', () => {
    render(<App />);

    // Switch to Indonesian
    fireEvent.click(screen.getByTitle(/Switch language/i));
    expect(
      screen.getByText(/Pahami System Design Secara Visual/i)
    ).toBeInTheDocument();

    // Go to Practice tab in ID
    fireEvent.click(screen.getAllByRole('button', { name: 'Tantangan Kasus' })[0]);
    expect(screen.getByText('Latihan Keputusan Arsitektur')).toBeInTheDocument();

    // Go to Design Lab tab in ID
    fireEvent.click(screen.getAllByRole('button', { name: 'Lab Arsitektur' })[0]);
    expect(screen.getByText('Lab Desain: Simulator Kapasitas & Ketahanan')).toBeInTheDocument();

    // Go to Cheatsheets tab in ID
    fireEvent.click(screen.getAllByRole('button', { name: 'Buku Saku' })[0]);
    expect(screen.getByText('Ringkasan System Design')).toBeInTheDocument();
  });

  it('collapses and reopens the course sidebar', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Start Learning: 01\. Foundations/i }));

    fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.queryByText('PROGRESS')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Show Curriculum' }));
    expect(screen.getByText('PROGRESS')).toBeInTheDocument();
  });

  it('steps through lesson diagrams and switches documentation tabs', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Start Learning: 01\. Foundations/i }));

    // Step 1 -> Step 2
    fireEvent.click(screen.getByRole('button', { name: /Next: Traffic Jam/i }));
    expect(screen.getByText(/STEP 2 \/ 2/i)).toBeInTheDocument();

    // Switch to Real-World Case tab
    fireEvent.click(screen.getByRole('button', { name: /Real-World Case: Google Search/i }));
    expect(screen.getByText(/Tail-Latency Hedged Requests/i)).toBeInTheDocument();
  });

  it('renders 25 randomized practice scenarios and toggles mobile burger menu', () => {
    render(<App />);

    // Open and close mobile burger menu
    const burgerBtn = screen.getByRole('button', { name: 'Open navigation menu' });
    fireEvent.click(burgerBtn);
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toBeInTheDocument();

    // Navigate to Case Challenges (Practice)
    fireEvent.click(screen.getAllByRole('button', { name: 'Case Challenges' })[0]);
    expect(screen.getByText('0 / 25')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Shuffle' })).toBeInTheDocument();
  });
});
