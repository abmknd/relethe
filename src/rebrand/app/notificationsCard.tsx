import cityLights from '../assets/app/networked-city-lights.webp';

/**
 * The right column's card content, for `SettingsAside`.
 *
 * `card-playful-illustrated` 1330:38110 is 268 rather than the shared card's
 * 340: its own artwork, a three-line body, and NO `actions-row`.
 * `networked_city_lights 1` 1330:38112 is a 320 square at y=-90.433 inside a
 * 140 band, which is 228.571% tall at -64.595%. The crop is the designer's,
 * so it is carried across rather than recomputed to something tidier.
 */
export const NOTIFICATIONS_CARD = {
  title: 'Stay in the loop',
  action: null,
  art: cityLights,
  artCrop: { height: '228.571%', top: '-64.595%' },
  body: (
    <>
      <span className="text-[var(--text-default-highlight-blue)]">Notifications</span>
      {' help you catch the moments that matter — new matches, introductions, replies, and invitations.'}
    </>
  ),
};
