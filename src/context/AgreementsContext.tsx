import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react';

import type { Agreement } from '@/components/AgreedTakeaways';

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// e.g. "Tue, 18 Nov"
function formatDate(date: Date) {
  return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
}

// placeholder agreements, shown until there are saved ones
const initialAgreements: Agreement[] = [
  {
    id: 'seed-1',
    text: 'Once a month we plan a weekend together.',
    topic: 'Who plans our weekends',
    date: 'Tue, 18 Nov',
  },
  {
    id: 'seed-2',
    text: 'At parties, we check in with each other now and then.',
    topic: 'Feeling left out at the party',
    date: 'Sun, 16 Nov',
  },
];

type AgreementsValue = {
  agreements: Agreement[]; // newest first
  addAgreement: (text: string, topic: string) => void;
};

const AgreementsContext = createContext<AgreementsValue | null>(null);

// Kept in memory only: the agreements are gone when the app is closed.
export function AgreementsProvider({ children }: { children: ReactNode }) {
  const [agreements, setAgreements] = useState(initialAgreements);

  const addAgreement = useCallback((text: string, topic: string) => {
    const now = new Date();
    setAgreements((current) => [
      { id: String(now.getTime()), text, topic, date: formatDate(now) },
      ...current,
    ]);
  }, []);

  const value = useMemo(() => ({ agreements, addAgreement }), [agreements, addAgreement]);

  return <AgreementsContext.Provider value={value}>{children}</AgreementsContext.Provider>;
}

export function useAgreements() {
  const context = useContext(AgreementsContext);
  if (!context) throw new Error('useAgreements must be used inside AgreementsProvider');
  return context;
}
