import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AgreementItem } from '@/components/AgreementItem';
import { AgreementToggle, type AgreementView } from '@/components/AgreementToggle';
import { AppText } from '@/components/AppText';
import { colors } from '@/constants/theme';

export type Agreement = {
  id: string;
  text: string;
  topic: string;
  date: string;
};

type AgreedTakeawaysProps = {
  agreements: Agreement[];
};

export function AgreedTakeaways({ agreements }: AgreedTakeawaysProps) {
  const [view, setView] = useState<AgreementView>('list');

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.texts}>
          <AppText variant="headingSmall">Agreed takeaways</AppText>
          <AppText variant="small" style={styles.subText}>
            {agreements.length} {agreements.length === 1 ? 'takeaway' : 'takeaways'} · how we improve
          </AppText>
        </View>
        <AgreementToggle value={view} onChange={setView} />
      </View>

      <View style={styles.list}>
        {agreements.map(({ id, text, topic, date }) => (
          <AgreementItem key={id} text={text} topic={topic} date={date} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 16, // space between the header and the list
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  texts: {
    flex: 1,
  },
  subText: {
    color: colors.ink600,
  },
  list: {
    gap: 12, // space between the takeaways
  },
});
