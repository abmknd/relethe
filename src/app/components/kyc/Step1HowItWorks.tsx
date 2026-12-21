import { HOW_IT_WORKS } from '../../constants/kyc';
import { SettingRow, SettingsList } from '../../ds';
import { PuzzleIcon, Timer01Icon, UserAccountIcon } from '../../../assets/system-icons';
import { Em, Step } from './kycKit';

/** Matches' own puzzle, a person, and the timer Settings pauses with. */
const GLYPHS = [PuzzleIcon, UserAccountIcon, Timer01Icon];

/** Step 1. Three rows in one list, and nothing else. */
export function Step1HowItWorks() {
  return (
    <Step heading={<>Meet people <Em>worth meeting.</Em></>}>
      <SettingsList>
        {HOW_IT_WORKS.map((row, i) => (
          <SettingRow
            key={row.title}
            glyph={GLYPHS[i]}
            tone="blue"
            tile={40}
            title={row.title}
            sub={row.desc}
            last={i === HOW_IT_WORKS.length - 1}
          />
        ))}
      </SettingsList>
    </Step>
  );
}
