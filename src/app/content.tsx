import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import WindSvg from '../../assets/icons/wind.svg';

import { AgreedTakeaways } from '@/components/AgreedTakeaways';
import { AppHeader } from '@/components/AppHeader';
import { AppText } from '@/components/AppText';
import { InfoBox } from '@/components/InfoBox';
import { TabBar } from '@/components/TabBar';
import { TalkCard } from '@/components/TalkCard';
import { colors, spacing } from '@/constants/theme';
import { useAgreements } from '@/context/AgreementsContext';

export default function ContentScreen() {
  const { agreements } = useAgreements();
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <AppHeader />
        <View style={styles.title}>
          <AppText variant="titleIntro" style={styles.label}>
            CONTENT
          </AppText>
          <AppText variant="heroQuestion">Topic talk</AppText>
        </View>
        <View style={styles.sections}>
          <TalkCard onStart={() => router.push('/talk')} />
          <InfoBox
            Icon={WindSvg}
            text="Check inner calm"
            subText="Only start the talk when emotions are low."
          />
          <AgreedTakeaways agreements={agreements} />
        </View>
      </ScrollView>
      <TabBar />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    gap: 24, // space between the header, title and sections
    paddingHorizontal: spacing.screen,
    paddingBottom: 120, // room so the last content can scroll above the floating TabBar
  },
  title: {
    gap: 4,
  },
  label: {
    letterSpacing: 1,
    color: colors.ink600,
  },
  sections: {
    gap: 24, // space between TalkCard, InfoBox and the takeaways
  },
});
