/**
 * GLASS, in five names (owner, 2026-12-24 and 28; design.md 5.17.1). A button
 * glass is pressed, a tag glass is read.
 *
 *   button-glass-dark    the media controls, and a photo's own buttons
 *   button-glass-light   the phone's floating tab bar, and the play button on
 *                        a video at rest
 *   tag-glass-dark       "Since June, 2026" on a room's banner. No border.
 *   tag-glass-light      "Would you like to meet?" on Suggested. Its dashed
 *                        border is drawn by the bubble.
 *
 * Alpha belongs here and nowhere else: these stand over moving or pictured
 * content. The blur is what makes them glass.
 */

/** Black at 40% with a 1px rim of black at 50% CENTRED ON THE EDGE (the
 *  owner's Figma export): a 0.5 shadow out plus a 0.5 inset is that band. An
 *  outline at -0.5px is not, since Chrome rounds the offset to a whole pixel. */
export const BUTTON_GLASS_DARK =
  'bg-[rgb(0_0_0/0.4)] backdrop-blur-[4px] shadow-[0_0_0_0.5px_rgb(0_0_0/0.5),inset_0_0_0_0.5px_rgb(0_0_0/0.5)] ' +
  'text-[var(--text-neutral-heading)]';

/** The tab bar's: white over a 24 blur, edged by two 5% inset shadows. */
export const BUTTON_GLASS_LIGHT =
  'bg-[var(--glass-mobile-fill)] backdrop-blur-[24px] backdrop-saturate-[1.85] ' +
  'shadow-[inset_.5px_-.5px_1px_1px_var(--glass-mobile-edge),inset_-.5px_.5px_1px_1px_var(--glass-mobile-edge)]';

/** The same glass at a disc's size over a picture: thinner, with a hairline
 *  (`action-glass` in the file). */
export const BUTTON_GLASS_LIGHT_ON_MEDIA =
  'bg-[rgba(255,255,255,0.5)] backdrop-blur-[4px] ' +
  'border-[length:var(--border-width-sm)] border-[var(--border-neutral-default)]';

/** A bar over one of our blue artworks: Blue 600 glass, so the artwork shows through it,
 *  lit along its top edge, with white ink (owner, 2026-12-28). */
export const BAR_GLASS_ON_BLUE =
  'bg-[linear-gradient(180deg,rgb(0_0_242/0.45),rgb(0_0_242/0.65))] backdrop-blur-[10px] backdrop-saturate-[1.6] ' +
  'shadow-[inset_0_0_0_1px_rgb(255_255_255/0.28),inset_0_1px_1px_0_rgb(255_255_255/0.6),0_8px_24px_0_rgb(0_0_0/0.16)] ' +
  'text-[var(--text-neutral-heading)]';

/** A card over the same artworks: the bar's glass, deeper on its left where its words
 *  start, with white ink (the owner's waiting room, 2026-12-30). */
export const CARD_GLASS_ON_BLUE =
  'bg-[linear-gradient(100deg,rgb(0_0_242/0.72),rgb(0_0_242/0.5))] backdrop-blur-[16px] ' +
  'shadow-[inset_0_0_0_1px_rgb(255_255_255/0.4)] text-[var(--text-neutral-heading)]';

export const TAG_GLASS_DARK = 'bg-[rgb(0_0_0/0.4)] backdrop-blur-[4px] text-[var(--text-neutral-heading)]';

export const TAG_GLASS_LIGHT = 'bg-[rgb(255_255_255/0.6)] backdrop-blur-[4px]';
