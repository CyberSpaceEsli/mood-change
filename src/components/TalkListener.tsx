import EarSvg from '../../assets/icons/ear.svg';
import WindSvg from '../../assets/icons/wind.svg';

import { AppText } from '@/components/AppText';
import { TalkRole } from '@/components/TalkRole';
import { colors } from '@/constants/theme';

type TalkListenerProps = {
  onSwitch?: () => void;
  onSettle?: () => void;
};

export function TalkListener({ onSwitch, onSettle }: TalkListenerProps) {
  return (
    <TalkRole
      roleLabel="You are the listener"
      Icon={EarSvg}
      info={{
        Icon: WindSvg,
        text: 'Calm rule,',
        subText: 'If emotions run high, use calm options.',
      }}
      firstStep={{ label: '1. LISTEN PEACEFULLY', text: 'Don’t interrupt or judge the wish.' }}
      sectionLabel="2. MIRROR THE WISH"
      sectionText="Repeat the wish in your own words. "
      switchLabel="Switch to speaker role"
      onSwitch={onSwitch}
      onMain={onSettle}
    >
      <AppText variant="heading">“I heard you wish is ...”</AppText>
      <AppText variant="body" style={{ color: colors.ink600 }}>
        Then ask: “Did I get that right?”
      </AppText>
    </TalkRole>
  );
}
