import { File, Paths } from 'expo-file-system';
import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react';

export type FeedbackCard = {
  id: string;
  theme: string; // neutral, without blame
  wish: string;
  createdAt: number; // milliseconds
};

type CardInput = Pick<FeedbackCard, 'theme' | 'wish'>;

type FeedbackCardsValue = {
  cards: FeedbackCard[]; // newest first
  /** Creates a card. Throws if the phone could not store it. */
  createCard: (input: CardInput) => void;
  /** Deletes the card for good. Throws if the phone could not store the change. */
  deleteCard: (id: string) => void;
};

const FeedbackCardsContext = createContext<FeedbackCardsValue | null>(null);

// The cards stay on this phone, in the app's own folder.
const getFile = () => new File(Paths.document, 'feedback-cards.json');

function loadCards(): FeedbackCard[] {
  try {
    const file = getFile();
    return file.exists ? JSON.parse(file.textSync()) : [];
  } catch (error) {
    console.warn('The feedback cards could not be read.', error);
    return [];
  }
}

export function FeedbackCardsProvider({ children }: { children: ReactNode }) {
  const [cards, setCards] = useState<FeedbackCard[]>(loadCards);

  const createCard = useCallback(
    (input: CardInput) => {
      const now = Date.now();
      const next = [{ id: String(now), ...input, createdAt: now }, ...cards];
      getFile().writeSync(JSON.stringify(next)); // first on the phone, then on the screen
      setCards(next);
    },
    [cards],
  );

  const deleteCard = useCallback(
    (id: string) => {
      const next = cards.filter((card) => card.id !== id);
      getFile().writeSync(JSON.stringify(next));
      setCards(next);
    },
    [cards],
  );

  const value = useMemo(() => ({ cards, createCard, deleteCard }), [cards, createCard, deleteCard]);

  return <FeedbackCardsContext.Provider value={value}>{children}</FeedbackCardsContext.Provider>;
}

export function useFeedbackCards() {
  const context = useContext(FeedbackCardsContext);
  if (!context) throw new Error('useFeedbackCards must be used inside FeedbackCardsProvider');
  return context;
}
