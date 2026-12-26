import { StyleSheet, View } from 'react-native';

import { WishScene } from './WishScene';

import { colors } from '@/constants/theme';

const CIRCLE = 230; // same size as the picture on the ComingSoon screen

export function WishCircle() {
  return (
    <View style={styles.shadow}>
      <View style={styles.circle}>
        <WishScene width={CIRCLE - 2} height={CIRCLE - 2} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: CIRCLE / 2,
    shadowColor: colors.ink900,
    shadowOpacity: 0.1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  circle: {
    width: CIRCLE,
    height: CIRCLE,
    borderRadius: CIRCLE / 2,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.outline,
    backgroundColor: colors.heroBackground,
  },
});
