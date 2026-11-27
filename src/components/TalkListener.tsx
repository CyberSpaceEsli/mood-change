import EarSvg from '../../assets/icons/ear.svg';

import { AppText } from '@/components/AppText';
import { TalkRole } from '@/components/TalkRole';
import { colors } from '@/constants/theme';

type TalkListenerProps = {
  topic: string;
  onSwitch?: () => void;
  onSettle?: () => void;
};

export function TalkListener({ topic, onSwitch, onSettle }: TalkListenerProps) {
  return (
    <TalkRole
      topic={topic}
      roleLabel="YOU ARE THE LISTENER"
      Icon={EarSvg}
      info={{
        Icon: EarSvg,
        text: 'Listen peacefully',
        subText: 'Don’t interrupt or judge the wish.',
      }}
      sectionLabel="MIRROR THE WISH"
      switchLabel="Switch to speaker role"
      onSwitch={onSwitch}
      onMain={onSettle}
    >
      <AppText variant="heading">“I heard you wish is ...”</AppText>
      <AppText variant="body" style={{ color: colors.ink600 }}>
        Repeat the wish in your own words. Then ask: “Did I get that right?”
      </AppText>
    </TalkRole>
  );
}
