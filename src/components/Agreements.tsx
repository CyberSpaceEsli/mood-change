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

type AgreementsProps = {
  agreements: Agreement[];
};

export function Agreements({ agreements }: AgreementsProps) {
  const [view, setView] = useState<AgreementView>('list');

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.texts}>
          <AppText variant="heading">Agreements</AppText>
          <AppText variant="heroText" style={styles.subText}>
            {agreements.length} {agreements.length === 1 ? 'item' : 'items'} · how we improve
          </AppText>
        </View>
        <AgreementToggle value={view} onChange={setView} />
      </View>

      <View style={styles.list}>
        {agreements.length === 0 ? (
          <View style={styles.empty}>
            <AppText style={styles.subText}>No agreement items collected yet.</AppText>
          </View>
        ) : (
          agreements.map(({ id, text, topic, date }) => (
            <AgreementItem key={id} text={text} topic={topic} date={date} />
          ))
        )}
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
  empty: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 20, // same box as an AgreementItem
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.outline,
  },
});
