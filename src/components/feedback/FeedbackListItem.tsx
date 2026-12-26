import { Alert, Pressable, StyleSheet, View } from 'react-native';

import TrashSvg from '../../../assets/icons/trash.svg';

import { WishScene } from './WishScene';

import { AppText } from '@/components/AppText';
import { colors } from '@/constants/theme';
import { formatDate } from '@/context/AgreementsContext';
import { type FeedbackCard, useFeedbackCards } from '@/context/FeedbackCardsContext';

const PICTURE = 132; // height

type FeedbackListItemProps = {
  card: FeedbackCard;
  width: number;
};

export function FeedbackListItem({ card, width }: FeedbackListItemProps) {
  const { deleteCard } = useFeedbackCards();

  const remove = () => {
    try {
      deleteCard(card.id);
    } catch (error) {
      console.warn('The feedback card could not be deleted.', error);
      Alert.alert('Your card could not be deleted', 'Please try again.');
    }
  };

  const confirmRemove = () =>
    Alert.alert('Delete this card?', 'Your wish will be gone for good.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: remove },
    ]);

  return (
    <View style={styles.card}>
      <View style={styles.picture}>
        <WishScene width={width - 2} height={PICTURE} />
      </View>
      <View style={styles.content}>
        <View style={styles.row}>
          <AppText variant="labelBig" style={styles.theme}>
            {card.theme}
          </AppText>
          <AppText variant="small" style={styles.date}>
            {formatDate(new Date(card.createdAt))}
          </AppText>
        </View>
        <View style={styles.row}>
          <AppText variant="headingSmall" style={styles.wish}>
            “{card.wish}”
          </AppText>
          <Pressable
            style={styles.delete}
            onPress={confirmRemove}
            hitSlop={13} // a finger-sized area of 44
            accessibilityRole="button"
            accessibilityLabel={`Delete card ${card.theme}`}
          >
            <TrashSvg width={18} height={18} color={colors.ink600} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 26,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.outline,
    boxShadow: '0px 4px 12px 1px rgba(27, 58, 64, 0.04)',
  },
  picture: {
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    overflow: 'hidden', // clips the picture to the card
  },
  content: {
    gap: 6,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  theme: {
    flex: 1,
    color: colors.forest,
  },
  date: {
    color: colors.ink600,
  },
  wish: {
    flex: 1,
  },
  delete: {
    alignSelf: 'flex-end',
    marginBottom: 4, // level with the last line of the wish
  },
});
