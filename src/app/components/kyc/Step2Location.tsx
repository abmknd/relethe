import { useState } from 'react';
import type { StepProps } from './kycData';
import {
  CITIES, EVENING_END, EVENING_START, cityTimezoneLabel, cityTimezoneValue, eveningOverlaps, type City,
} from '../../constants/cities';
import { DaylightBand } from '../landing/primitives';
import {
  BODY_4A, BODY_5A, BODY_6, Check, CompactIcon, FieldGroup, FieldLead, SettingsField, SettingsList, TITLE_3, TITLE_4B,
} from '../../ds';
import { SearchIcon } from '../../../assets/system-icons';
import { FLAGS } from '../../../assets/flags';
import { DayAxis, Em, Step } from './kycKit';

/**
 * Step 2. Location only matters because it decides who you can actually meet,
 * so each city's row carries that answer: its 6 to 9pm, drawn on YOUR clock
 * (`DaylightBand`, design.md 5.12).
 *
 * UNTIL A CITY IS PICKED the clock is this device's. It used to stand on
 * Lagos, marked as chosen, with CONTINUE shut.
 */

/** The rows' and the axis's shared columns, so the hours sit over the bars. */
const COLS = 'grid w-full grid-cols-[40px_112px_minmax(0,1fr)_16px] items-center gap-x-[12px] px-[8px] max-sm:grid-cols-[40px_88px_minmax(0,1fr)_16px] max-sm:gap-x-[8px]';

export function Step2Location({ data, updateData }: StepProps) {
  const [query, setQuery] = useState('');

  const picked = CITIES.find((c) => c.name === data.city);
  const me: City = picked ?? { country: '', name: 'here', abbr: '', offsetHours: -new Date().getTimezoneOffset() / 60 };
  const q = query.trim().toLowerCase();
  const shown = q ? CITIES.filter((c) => c.name.toLowerCase().includes(q)) : CITIES;
  const overlapCount = CITIES.filter((c) => c.name !== me.name && eveningOverlaps(c, me)).length;

  return (
    <Step
      heading={<>Who could you meet <Em>tonight?</Em></>}
      body="Pick your city. The bars show each city’s 6 to 9pm on your clock."
    >
      {picked && (
        <FieldGroup label="Your city" note={cityTimezoneLabel(picked)}>
          <div className="flex w-full flex-col gap-[12px] rounded-[8px] border border-[var(--border-neutral-default)] p-[16px]">
            <span className="flex items-center justify-between gap-[12px]">
              <span className={'text-[var(--text-default-heading)] ' + TITLE_3}>{picked.name}</span>
              <span className={'text-right text-[var(--text-default-caption)] ' + BODY_5A}>
                {overlapCount} of {CITIES.length - 1} cities share your evening
              </span>
            </span>
            <DaylightBand windows={[[EVENING_START, EVENING_END]]} tone="me" label={`Your evening, 6pm to 9pm in ${picked.name}`} />
          </div>
        </FieldGroup>
      )}

      <FieldGroup label={picked ? 'The cohort' : 'Your city'} htmlFor="kyc-city">
        <div className="flex w-full flex-col gap-[12px]">
          <SettingsField
            id="kyc-city"
            value={query}
            onChange={setQuery}
            placeholder="Search cities"
            lead={<FieldLead glyph={SearchIcon} />}
          />
          <SettingsList>
            <div className="w-full border-b border-[var(--border-neutral-default)] bg-[var(--surface-neutral-subtle)] px-[8px] py-[8px]">
              <div className={COLS}>
                <span className={'col-span-2 text-[var(--text-default-caption)] ' + BODY_5A}>Their 6 to 9pm</span>
                <DayAxis />
                <span />
              </div>
            </div>

            <div role="radiogroup" aria-label="Your city" className="flex w-full flex-col gap-[4px] px-[8px] pb-[8px] pt-[16px]">
              {shown.map((city) => {
                const isMe = city.name === picked?.name;
                const shift = city.offsetHours - me.offsetHours;
                const overlaps = isMe || eveningOverlaps(city, me);
                const note = isMe
                  ? 'Your evening'
                  : overlaps
                    ? 'Shares your evening'
                    : `${Math.abs(shift)}h ${shift > 0 ? 'ahead' : 'behind'}`;
                return (
                  <label
                    key={city.name}
                    className={
                      /* The picked row keeps the white ground: on Blue 50 its
                         band's empty hours disappear. */
                      COLS + ' cursor-pointer rounded-[8px] py-[8px] transition-colors duration-200 ease-out ' +
                      (isMe ? '' : 'row-glare')
                    }
                  >
                    <CompactIcon glyph={FLAGS[city.country]} tone="primary" />
                    <span className="flex min-w-0 flex-col">
                      <span className={'truncate text-[var(--text-default-heading)] ' + TITLE_4B}>{city.name}</span>
                      <span className={(overlaps ? 'text-[var(--text-default-highlight-blue)] ' : 'text-[var(--text-default-subtle)] ') + BODY_6}>
                        {note}
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-col gap-[4px]">
                      <DaylightBand
                        windows={[[EVENING_START - shift, EVENING_END - shift]]}
                        tone={isMe ? 'me' : overlaps ? 'overlap' : 'off'}
                        label={`${city.name}’s evening on your clock`}
                      />
                      <span className={'text-[var(--text-default-placeholder)] ' + BODY_6}>{cityTimezoneLabel(city)}</span>
                    </span>
                    <Check
                      shape="circle"
                      name="kyc-city-choice"
                      value={city.name}
                      checked={isMe}
                      onChange={() => updateData({ city: city.name, timezone: cityTimezoneValue(city) })}
                    />
                  </label>
                );
              })}
              {shown.length === 0 && (
                <p className={'px-[8px] pb-[8px] text-[var(--text-default-caption)] ' + BODY_4A}>
                  No match for “{query.trim()}”. Pick the closest big city for now.
                </p>
              )}
            </div>
          </SettingsList>
        </div>
      </FieldGroup>
    </Step>
  );
}
