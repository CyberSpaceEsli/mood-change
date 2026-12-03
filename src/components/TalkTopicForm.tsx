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
      <InputCard Icon={PinSvg} title="Topic" subText="Choose one neutral topic.">
        <TextField
          value={topic}
          onChangeText={(text) => onChange({ ...values, topic: text })}
          placeholder={'e.g. Party at Sam\'s place.'}
        />
      </InputCard>

      <InputCard Icon={FeedbackSvg} title="My wish" subText="A wish is not a demand.">
        {!noWish && (
          <TextField value={wish} onChangeText={(text) => onChange({ ...values, wish: text })} placeholder="e.g. I wish that I won't feel left out at social events, as it made me feel isolated." />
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

      {/* <InfoBox
        Icon={WindSvg}
        text="Calm rule"
        subText="If emotions run high, use calm."
      /> */}

      <View style={styles.roles}>
        <View style={styles.rolesIntro}>
          <View style={styles.hint}>
            <InfoSvg width={14} height={14} color={colors.ink900} />
            <AppText variant="label" style={styles.hintText}>
              Decide on the roles.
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
    gap: 24, // space between the cards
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
    color: colors.ink900,
  },
});
