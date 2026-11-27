import FeedbackSvg from '../../assets/icons/feedback.svg';

import { AppText } from '@/components/AppText';
import { TalkRole } from '@/components/TalkRole';
import { TalkTimer } from '@/components/TalkTimer';

type TalkSpeakerProps = {
  topic: string;
  wish: string; // empty when "No wish this time" was chosen
  onSwitch?: () => void;
  onSettle?: () => void;
};

export function TalkSpeaker({ topic, wish, onSwitch, onSettle }: TalkSpeakerProps) {
  return (
    <TalkRole
      topic={topic}
      roleLabel="YOU ARE THE SPEAKER"
      Icon={FeedbackSvg}
      headerRight={<TalkTimer />}
      info={{
        Icon: FeedbackSvg,
        text: 'Speak your wish',
        subText: 'Read the wish calm, and without blame.',
      }}
      sectionLabel="YOUR WISH TO SHARE"
      switchLabel="Switch to listener role"
      onSwitch={onSwitch}
      onMain={onSettle}
    >
      <AppText variant="heading">{wish.trim() !== '' ? `“${wish.trim()}”` : 'No wish this time.'}</AppText>
    </TalkRole>
  );
}
