import AgreeSvg from '../../assets/icons/agree.svg';
import BookmarkSvg from '../../assets/icons/bookmark.svg';
import SpeakSvg from '../../assets/icons/speak.svg';

import { TalkRole } from '@/components/TalkRole';
import { TextField } from '@/components/TextField';

type TalkAgreeProps = {
  topic: string;
  takeaway: string;
  onChange: (takeaway: string) => void;
  onSave?: () => void;
};

export function TalkAgree({ topic, takeaway, onChange, onSave }: TalkAgreeProps) {
  return (
    <TalkRole
      topic={topic}
      roleLabel="AGREE TOGETHER"
      Icon={AgreeSvg}
      labelIcon={SpeakSvg}
      info={{
        Icon: AgreeSvg,
        text: 'Find a takeaway',
        subText: 'Agree on one small step you both try.',
      }}
      sectionLabel="OUR TAKEAWAY"
      sectionHint="Both write the same"
      boxed={false}
      mainLabel="Save takeaway"
      MainIcon={BookmarkSvg}
      onMain={onSave}
      mainDisabled={takeaway.trim() === ''}
    >
      <TextField
        value={takeaway}
        onChangeText={onChange}
        placeholder="e.g. Once a month we plan a weekend together, on a Thursday evening."
      />
    </TalkRole>
  );
}
