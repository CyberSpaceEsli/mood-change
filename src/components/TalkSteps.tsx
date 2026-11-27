import { ProcessNav } from '@/components/ProcessNav';

const steps = [
  { letter: '1', title: 'Topic' },
  { letter: '2', title: 'Talk' },
  { letter: '3', title: 'Agree' },
];

type TalkStepsProps = {
  step: number; // current step, 1 to 3
};

export function TalkSteps({ step }: TalkStepsProps) {
  return <ProcessNav step={step} steps={steps} />;
}
