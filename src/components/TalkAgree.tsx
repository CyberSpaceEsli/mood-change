import { Pressable, StyleSheet } from 'react-native';

import SpeechBubbleCheckSvg from '../../assets/icons/speech-bubble-check.svg';

import { AppText } from '@/components/AppText';
import { CheckBox } from '@/components/CheckBox';
import { TalkRole } from '@/components/TalkRole';
import { TextField } from '@/components/TextField';
import { colors } from '@/constants/theme';

type TalkAgreeProps = {
  takeaway: string;
  onChange: (takeaway: string) => void;
  noAgreement: boolean;
  onNoAgreementChange: (noAgreement: boolean) => void;
  onSave?: () => void;
};

export function TalkAgree({ takeaway, onChange, noAgreement, onNoAgreementChange, onSave }: TalkAgreeProps) {
  return (
    <TalkRole
      roleLabel="Agree together"
      Icon={SpeechBubbleCheckSvg}
      sectionLabel="OUR AGREEMENT"
      sectionText="Agree on a step to improve together."
      boxed={false}
      mainLabel={noAgreement ? 'Finish talk' : 'Save agreement'}
      mainArrow={false}
      onMain={onSave}
      mainDisabled={!noAgreement && takeaway.trim() === ''}
    >
      {!noAgreement && (
        <TextField
          value={takeaway}
          onChangeText={onChange}
          placeholder="e.g. Every hour we check in with each other, at a social event."
        />
      )}
      <Pressable
        style={styles.checkRow}
        onPress={() => onNoAgreementChange(!noAgreement)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: noAgreement }}
      >
        <CheckBox checked={noAgreement} size={22} radius={6} checkedBackground={colors.white} checkedBorderColor={colors.forest} />
        <AppText variant="label">No agreement this time</AppText>
      </Pressable>
    </TalkRole>
  );
}

const styles = StyleSheet.create({
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10, // as in the "No wish this time" row
  },
});
