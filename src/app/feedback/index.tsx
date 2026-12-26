import { router } from 'expo-router';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';

import PlusSvg from '../../../assets/icons/plus.svg';

import { AppHeader } from '@/components/AppHeader';
import { AppText } from '@/components/AppText';
import { FeedbackButton } from '@/components/feedback/FeedbackButton';
import { FeedbackListItem } from '@/components/feedback/FeedbackListItem';
import { WishCircle } from '@/components/feedback/WishCircle';
import { TabBar } from '@/components/TabBar';
import { colors, spacing } from '@/constants/theme';
import { useFeedbackCards } from '@/context/FeedbackCardsContext';

const createCard = () => router.push('/feedback/new');

export default function FeedbackScreen() {
  const { cards } = useFeedbackCards();
  const { width } = useWindowDimensions();

  if (cards.length === 0) {
    return (
      <View style={styles.screen}>
        <View style={styles.header}>
          <AppHeader />
        </View>
        <View style={styles.empty}>
          <WishCircle />
          <View style={styles.emptyTexts}>
            <AppText variant="heroQuestion" style={styles.centered}>
              {'Feedback\non your mind?'}
            </AppText>
            <AppText variant="body" style={[styles.centered, styles.subText]}>
              {'Write a feedback card first, then choose\na good moment to share it.'}
            </AppText>
          </View>
          <FeedbackButton label="Create a card" Icon={PlusSvg} onPress={createCard} />
        </View>
        <TabBar />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={cards}
        keyExtractor={(card) => card.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <FeedbackListItem card={item} width={width - 2 * spacing.screen} />
        )}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <AppHeader />
            <View style={styles.title}>
              <View style={styles.titleTexts}>
                <AppText variant="heading">Feedback cards</AppText>
                <AppText variant="heroText" style={styles.subText}>
                  {cards.length} {cards.length === 1 ? 'card' : 'cards'} · wishes, not demands
                </AppText>
              </View>
              <FeedbackButton label="New" Icon={PlusSvg} onPress={createCard} style={styles.newButton} />
            </View>
          </View>
        }
      />
      <TabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.screen,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center', // centred between the header and the TabBar
    gap: 32,
    paddingBottom: 100, // room for the floating TabBar
    paddingHorizontal: spacing.screen,
  },
  emptyTexts: {
    alignItems: 'center',
    gap: 12,
  },
  centered: {
    textAlign: 'center',
  },
  subText: {
    color: colors.ink600,
  },
  list: {
    gap: 20, // space between the cards
    paddingHorizontal: spacing.screen,
    paddingBottom: 120, // room so the last card can scroll above the floating TabBar
  },
  listHeader: {
    gap: 24, // space between the header and the title
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titleTexts: {
    flex: 1,
  },
  newButton: {
    paddingHorizontal: 18,
  },
});
