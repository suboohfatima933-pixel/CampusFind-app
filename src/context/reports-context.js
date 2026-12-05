
import React, { createContext, useContext, useState } from 'react';

const ReportsContext = createContext(null);

const initialReports = [
  {
    id: '1',
    name: 'Student ID Card',
    category: 'ID Card',
    location: 'Library',
    date: 'Dec 04, 2026',
    type: 'Lost',
    description: 'Blue university student ID card.',
    status: 'Open',
    isOwner: true,
  },
  {
    id: '2',
    name: 'Black Wallet',
    category: 'Wallet',
    location: 'Cafeteria',
    date: 'Dec 03, 2026',
    type: 'Found',
    description: 'Black leather wallet found near the cafeteria.',
    status: 'Open',
    isOwner: false,
  },
  {
    id: '3',
    name: 'Car Keys',
    category: 'Keys',
    location: 'Main Gate',
    date: 'Dec 02, 2026',
    type: 'Lost',
    description: 'A set of car keys with a small keychain.',
    status: 'Open',
    isOwner: true,
  },
  {
    id: '4',
    name: 'Samsung Phone',
    category: 'Phone',
    location: 'Classrooms',
    date: 'Dec 01, 2026',
    type: 'Found',
    description: 'Samsung phone found in a classroom.',
    status: 'Open',
    isOwner: false,
  },
  {
    id: '5',
    name: 'Black Backpack',
    category: 'Bag',
    location: 'Library',
    date: 'Nov 30, 2026',
    type: 'Lost',
    description: 'Black backpack containing notebooks.',
    status: 'Returned',
    isOwner: true,
  },
];

export function ReportsProvider({ children }) {
  const [reports, setReports] = useState(initialReports);

  const markReturned = (id) => {
    setReports((currentReports) =>
      currentReports.map((report) =>
        report.id === id
          ? { ...report, status: 'Returned' }
          : report
      )
    );
  };

  const deleteReport = (id) => {
    setReports((currentReports) =>
      currentReports.filter((report) => report.id !== id)
    );
  };

  return (
    <ReportsContext.Provider
      value={{ reports, markReturned, deleteReport }}
    >
      {children}
    </ReportsContext.Provider>
  );
}

export function useReports() {
  const context = useContext(ReportsContext);

  if (!context) {
    throw new Error('useReports must be used inside ReportsProvider');
  }

  return context;
}
