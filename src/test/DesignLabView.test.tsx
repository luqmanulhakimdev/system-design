import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DesignLabView } from '../components/DesignLabView';

describe('DesignLabView', () => {
  it('updates capacity telemetry when toggling architecture components', () => {
    render(<DesignLabView lang="en" />);

    expect(screen.getByText('42,000 req/s')).toBeInTheDocument();

    // Enable 2x DB Read Replicas (multiplies capacity by 1.5x -> 63,000 req/s)
    fireEvent.click(screen.getByRole('button', { name: /2x DB Read Replicas/i }));
    expect(screen.getByText('63,000 req/s')).toBeInTheDocument();
  });

  it('renders Indonesian labels when lang is id', () => {
    render(<DesignLabView lang="id" />);
    expect(screen.getByText('Telemetri Sistem Langsung')).toBeInTheDocument();
    expect(screen.getByText('KAPASITAS MAKS AMAN')).toBeInTheDocument();
  });
});
