import React from 'react';

export interface Category {
  id: 'work' | 'personal' | 'travel' | 'shopping' | 'health' | 'finance';
  name: string;
  icon: React.ReactNode;
  gradient: string;
  cardIcon: React.ReactNode;
}

export const categories: Category[] = [
  {
    id: 'work',
    name: 'Work',
    icon: (
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="9" width="24" height="18" rx="2" />
        <path d="M10 9V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" />
        <path d="M4 15h24" />
      </svg>
    ),
    gradient: 'from-blue-50 to-blue-100 dark:from-blue-950/40 dark:to-blue-900/30',
    cardIcon: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 text-blue-500 dark:text-blue-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="9" width="24" height="18" rx="2" />
        <path d="M10 9V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" />
        <path d="M4 15h24" />
      </svg>
    )
  },
  {
    id: 'personal',
    name: 'Personal',
    icon: (
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    gradient: 'from-emerald-50 to-emerald-100 dark:from-emerald-950/40 dark:to-emerald-900/30',
    cardIcon: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 text-emerald-500 dark:text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    )
  },
  {
    id: 'travel',
    name: 'Travel',
    icon: (
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </svg>
    ),
    gradient: 'from-amber-50 to-amber-100 dark:from-amber-950/40 dark:to-amber-900/30',
    cardIcon: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 text-amber-500 dark:text-amber-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </svg>
    )
  },
  {
    id: 'shopping',
    name: 'Shopping',
    icon: (
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    ),
    gradient: 'from-pink-50 to-pink-100 dark:from-pink-950/40 dark:to-pink-900/30',
    cardIcon: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 text-pink-500 dark:text-pink-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    )
  },
  {
    id: 'health',
    name: 'Health',
    icon: (
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
    gradient: 'from-teal-50 to-teal-100 dark:from-teal-950/40 dark:to-teal-900/30',
    cardIcon: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 text-teal-500 dark:text-teal-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    )
  },
  {
    id: 'finance',
    name: 'Finance',
    icon: (
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    ),
    gradient: 'from-purple-50 to-purple-100 dark:from-purple-950/40 dark:to-purple-900/30',
    cardIcon: (
      <svg viewBox="0 0 32 32" className="w-12 h-12 text-purple-500 dark:text-purple-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    )
  }
];
