import React from 'react';
import ParkingTab from '../components/specialized/ParkingTab';
import { mockSpaces } from '../data/mockData';

export function Parking() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <ParkingTab spaces={mockSpaces} />
    </main>
  );
}
