import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react';

import type { Agreement } from '@/components/Agreements';

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// e.g. "Tue, 18 Nov"
export function formatDate(date: Date) {
  return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
}

type AgreementsValue = {
  agreements: Agreement[]; // newest first
  addAgreement: (text: string, topic: string) => void;
};

const AgreementsContext = createContext<AgreementsValue | null>(null);

// Kept in memory only: the agreements are gone when the app is closed.
export function AgreementsProvider({ children }: { children: ReactNode }) {
  const [agreements, setAgreements] = useState<Agreement[]>([]);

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
