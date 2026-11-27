import { Pressable, StyleSheet, View } from 'react-native';

import EarSvg from '../../assets/icons/ear.svg';
import FeedbackSvg from '../../assets/icons/feedback.svg';
import InfoSvg from '../../assets/icons/info.svg';
import PinSvg from '../../assets/icons/pin.svg';
import WindSvg from '../../assets/icons/wind.svg';

import { AppText } from '@/components/AppText';
import { CheckBox } from '@/components/CheckBox';
import { InfoBox } from '@/components/InfoBox';
import { InputCard } from '@/components/InputCard';
import { RoleOption } from '@/components/RoleOption';
import { TextField } from '@/components/TextField';
import { colors } from '@/constants/theme';

export type TalkValues = {
  topic: string;
  wish: string;
  noWish: boolean;
};

type TalkTopicFormProps = {
  values: TalkValues;
  onChange: (values: TalkValues) => void;
  onSpeaker?: () => void;
  onListener?: () => void;
};

export function TalkTopicForm({ values, onChange, onSpeaker, onListener }: TalkTopicFormProps) {
  const { topic, wish, noWish } = values;

  return (
    <View style={styles.form}>
      <InputCard Icon={PinSvg} title="Topic" subText="Agree on one neutral topic.">
        <TextField
          value={topic}
          onChangeText={(text) => onChange({ ...values, topic: text })}
          placeholder={'e.g. We haven’t planned a weekend together this month.'}
        />
      </InputCard>

      <InputCard Icon={FeedbackSvg} title="My wish" subText="A wish is not a demand.">
        {!noWish && (
          <TextField value={wish} onChangeText={(text) => onChange({ ...values, wish: text })} placeholder="I wish that we..." />
        )}
        <Pressable
          style={styles.checkRow}
          onPress={() => onChange({ ...values, noWish: !noWish })}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: noWish }}
        >
          <CheckBox checked={noWish} size={22} radius={6} checkedBackground={colors.white} checkedBorderColor={colors.forest} />
          <AppText variant="label">No wish this time</AppText>
        </Pressable>
      </InputCard>

      <InfoBox
        Icon={WindSvg}
        text="Calm rule"
        subText="If emotions run high, pause for a calm."
      />

      <View style={styles.roles}>
        <View style={styles.rolesIntro}>
          <AppText variant="titleIntro" style={styles.label}>
            START TALK
          </AppText>
          <View style={styles.hint}>
            <InfoSvg width={14} height={14} color={colors.ink600} />
            <AppText variant="titleIntro" style={styles.hintText}>
              Decide on the roles together.
            </AppText>
          </View>
        </View>
        <RoleOption Icon={FeedbackSvg} title="Speaker" text="I share my wish first" primary onPress={onSpeaker} />
        <RoleOption Icon={EarSvg} title="Listener" text="I listen peacefully first" onPress={onListener} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 16, // space between the cards
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  roles: {
    gap: 12,
  },
  rolesIntro: {
    gap: 4,
  },
  label: {
    letterSpacing: 1,
    color: colors.ink900,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hintText: {
    color: colors.ink600,
  },
});
