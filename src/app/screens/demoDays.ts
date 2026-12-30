/** The demo's today. Cases and steps run on the real clock; read them as days before it. */
export const TODAY = '2024-10-16';
export const minutesNow = () => Math.floor(Date.now() / 60000);
const plus = (days: number) => {
  const d = new Date(`${TODAY}T12:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
export const dayIn = plus;
export const dayAt = (at: number) => plus(-Math.max(0, Math.floor((minutesNow() - at) / 1440)));
export const dayName = (on: string) => new Date(`${on}T12:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
