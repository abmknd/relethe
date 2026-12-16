import { useEffect, useMemo, useState } from 'react';
import { getUserProfile, listUsers, saveUserProfile } from "../api";
import { DAY_OPTIONS, formatSlot } from "../time";
import type { AvailabilitySlot, AppUser, UserProfile } from "../types";
import { bridgeRoleTaxonomy, LEGACY_ROLE_OPTIONS, ROLE_OPTIONS } from "../constants/roles";

const defaultSlot: AvailabilitySlot = {
  dayOfWeek: 1,
  startHour: 18,
  endHour: 19,
};

function emptyProfile(userId: string): UserProfile {
  return {
    user: {
      id: userId,
      displayName: '',
      handle: '',
      email: '',
      timezone: 'UTC',
      location: '',
      isActive: true,
      matchingEnabled: true,
    },
    preferences: {
      matchIntent: [],
      offers: [],
      asks: [],
      preferredLocations: [],
      userType: '',
      preferredUserTypes: [],
      interests: [],
      objectives: [],
      introText: '',
      meetingFormat: ['video'],
      localOnly: false,
      blockedUserIds: [],
    },
    availability: [],
  };
}

function normalizeProfileForUi(profile: UserProfile): UserProfile {
  return {
    ...profile,
    preferences: {
      ...profile.preferences,
      matchIntent: profile.preferences.matchIntent ?? [],
      offers: profile.preferences.offers ?? [],
      asks: profile.preferences.asks ?? [],
      preferredLocations: profile.preferences.preferredLocations ?? [],
      preferredUserTypes: profile.preferences.preferredUserTypes ?? [],
      interests: profile.preferences.interests ?? [],
      objectives: profile.preferences.objectives ?? [],
      blockedUserIds: profile.preferences.blockedUserIds ?? [],
    },
    availability: profile.availability ?? [],
  };
}

function parseCsv(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function validateProfile(profile: UserProfile) {
  if (!profile.user.displayName.trim()) {
    return 'Display name is required.';
  }
  if (!profile.user.timezone.trim()) {
    return 'Timezone is required.';
  }
  if (!profile.user.location.trim()) {
    return 'Location is required.';
  }
  if (!profile.preferences.matchIntent.length) {
    return 'At least one match intent is required.';
  }
  if (!profile.preferences.offers.length) {
    return 'Add at least one offer (what you can provide).';
  }
  if (!profile.preferences.asks.length) {
    return 'Add at least one ask (what you need).';
  }
  if (!profile.preferences.userType) {
    return 'Pick a user role (founder, operator, etc.) for this user.';
  }
  if (!(profile.preferences.preferredUserTypes ?? []).length) {
    return 'Pick at least one preferred user role for this user.';
  }
  if (!profile.preferences.interests.length) {
    return 'Add at least one interest.';
  }
  if (!profile.availability.length) {
    return 'Add at least one availability slot.';
  }
  for (const slot of profile.availability) {
    if (!Number.isInteger(slot.dayOfWeek) || slot.dayOfWeek < 0 || slot.dayOfWeek > 6) {
      return 'Availability day must be between 0 and 6.';
    }
    if (!Number.isInteger(slot.startHour) || !Number.isInteger(slot.endHour)) {
      return 'Availability start/end must be whole hours.';
    }
    if (slot.startHour < 0 || slot.startHour > 23 || slot.endHour < 1 || slot.endHour > 24) {
      return 'Availability hours must be within 0-24.';
    }
    if (slot.endHour <= slot.startHour) {
      return 'Availability end hour must be after start hour.';
    }
  }

  return null;
}

export default function AdminOnboardingPage() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [message, setMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [newSlot, setNewSlot] = useState<AvailabilitySlot>(defaultSlot);

  useEffect(() => {
    listUsers()
      .then((nextUsers) => {
        setUsers(nextUsers);
        if (nextUsers[0]) {
          setSelectedUserId(nextUsers[0].id);
        }
      })
      .catch((error) => {
        setMessage(error instanceof Error ? error.message : 'Failed to load users');
      });
  }, []);

  useEffect(() => {
    if (!selectedUserId) {
      return;
    }

    getUserProfile(selectedUserId)
      .then((nextProfile) => {
        setProfile(normalizeProfileForUi(nextProfile));
      })
      .catch(() => {
        setProfile(emptyProfile(selectedUserId));
      });
  }, [selectedUserId]);

  const intentCsv = useMemo(() => (profile?.preferences.matchIntent ?? []).join(', '), [profile]);
  const offersCsv = useMemo(() => (profile?.preferences.offers ?? []).join(', '), [profile]);
  const asksCsv = useMemo(() => (profile?.preferences.asks ?? []).join(', '), [profile]);
  const preferredLocationsCsv = useMemo(() => (profile?.preferences.preferredLocations ?? []).join(', '), [profile]);
  const interestsCsv = useMemo(() => (profile?.preferences.interests ?? []).join(', '), [profile]);
  const objectivesCsv = useMemo(() => (profile?.preferences.objectives ?? []).join(', '), [profile]);
  const blockedCsv = useMemo(() => (profile?.preferences.blockedUserIds ?? []).join(', '), [profile]);

  function updateProfile(mutator: (current: UserProfile) => UserProfile) {
    setProfile((current) => {
      if (!current) {
        return current;
      }
      return mutator(current);
    });
  }

  function addSlot() {
    if (newSlot.endHour <= newSlot.startHour) {
      setMessage('End hour must be after start hour.');
      return;
    }

    updateProfile((current) => ({
      ...current,
      availability: [
        ...current.availability,
        {
          ...newSlot,
          timezone: current.user.timezone || 'UTC',
        },
      ],
    }));
    setMessage('');
  }

  async function handleSave() {
    if (!profile) {
      return;
    }

    setIsSaving(true);
    setMessage('');
    const validationError = validateProfile(profile);
    if (validationError) {
      setMessage(validationError);
      setIsSaving(false);
      return;
    }

    try {
      // Same bridge KYC applies: a preferred-roles list written here has to
      // intersect with profiles stored under the old six-entry taxonomy, and
      // every write point has to do it or the two disagree.
      const saved = await saveUserProfile(profile.user.id, {
        ...profile,
        preferences: {
          ...profile.preferences,
          preferredUserTypes: bridgeRoleTaxonomy(profile.preferences.preferredUserTypes ?? []),
        },
      });
      setProfile(normalizeProfileForUi(saved));
      setMessage('Onboarding/settings data saved to SQLite.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to save profile');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="bg-[#0d140d] border border-white/10 rounded-xl p-5">
        <h2 className="text-base font-semibold mb-3">Structured onboarding + settings persistence</h2>
        <label className="text-sm text-white/70">Select user</label>
        <select
          className="mt-1 w-full md:w-[360px] bg-black/30 border border-white/15 rounded px-3 py-2 text-sm"
          value={selectedUserId}
          onChange={(event) => setSelectedUserId(event.target.value)}
        >
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.displayName} (@{user.handle ?? '—'})
            </option>
          ))}
        </select>
      </section>

      {!profile ? null : (
        <section className="bg-[#0d140d] border border-white/10 rounded-xl p-5 space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <label className="text-sm text-white/70">
              Display name
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={profile.user.displayName}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    user: {
                      ...current.user,
                      displayName: event.target.value,
                    },
                  }))
                }
              />
            </label>
            <label className="text-sm text-white/70">
              Handle
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={profile.user.handle}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    user: {
                      ...current.user,
                      handle: event.target.value,
                    },
                  }))
                }
              />
            </label>
            <label className="text-sm text-white/70">
              Email
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={profile.user.email}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    user: {
                      ...current.user,
                      email: event.target.value,
                    },
                  }))
                }
              />
            </label>
            <label className="text-sm text-white/70">
              Timezone
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={profile.user.timezone}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    user: {
                      ...current.user,
                      timezone: event.target.value,
                    },
                  }))
                }
              />
            </label>
            <label className="text-sm text-white/70 md:col-span-2">
              Location
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={profile.user.location}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    user: {
                      ...current.user,
                      location: event.target.value,
                    },
                  }))
                }
              />
            </label>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <label className="text-sm text-white/70">
              Match intent (comma-separated)
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={intentCsv}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    preferences: {
                      ...current.preferences,
                      matchIntent: parseCsv(event.target.value),
                    },
                  }))
                }
              />
            </label>
            <label className="text-sm text-white/70">
              Offers (comma-separated)
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={offersCsv}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    preferences: {
                      ...current.preferences,
                      offers: parseCsv(event.target.value),
                    },
                  }))
                }
              />
            </label>
            <label className="text-sm text-white/70">
              Asks (comma-separated)
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={asksCsv}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    preferences: {
                      ...current.preferences,
                      asks: parseCsv(event.target.value),
                    },
                  }))
                }
              />
            </label>
            <label className="text-sm text-white/70">
              User role
              <select
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={profile.preferences.userType ?? ''}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    preferences: {
                      ...current.preferences,
                      userType: event.target.value,
                    },
                  }))
                }
              >
                <option value="">Select a role…</option>
                {ROLE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
                {/* A role saved under the old taxonomy, or typed into KYC's
                    "Something else" field, has no option to select. Without
                    this the control renders blank and reads as missing data
                    rather than as data the list no longer offers. */}
                {profile.preferences.userType &&
                !ROLE_OPTIONS.includes(profile.preferences.userType as (typeof ROLE_OPTIONS)[number]) ? (
                  <option value={profile.preferences.userType}>
                    {profile.preferences.userType}
                    {LEGACY_ROLE_OPTIONS.includes(profile.preferences.userType) ? ' (retired)' : ' (free text)'}
                  </option>
                ) : null}
              </select>
            </label>
            <fieldset className="text-sm text-white/70">
              <legend>Preferred user roles (multi-select)</legend>
              <div className="mt-1 grid grid-cols-2 gap-1">
                {ROLE_OPTIONS.map((option) => {
                  const selected = (profile.preferences.preferredUserTypes ?? []).includes(option);
                  return (
                    <label
                      key={option}
                      className={`flex items-center gap-2 px-3 py-2 rounded border cursor-pointer ${
                        selected
                          ? 'border-[#7FFF00]/40 bg-[#7FFF00]/10 text-[#c9ff87]'
                          : 'border-white/15 bg-black/30 text-white/70'
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="accent-[#7FFF00]"
                        checked={selected}
                        onChange={(event) =>
                          updateProfile((current) => {
                            const previous = current.preferences.preferredUserTypes ?? [];
                            const next = event.target.checked
                              ? [...previous, option]
                              : previous.filter((value) => value !== option);
                            return {
                              ...current,
                              preferences: {
                                ...current.preferences,
                                preferredUserTypes: next,
                              },
                            };
                          })
                        }
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <label className="text-sm text-white/70">
              Interests (comma-separated)
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={interestsCsv}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    preferences: {
                      ...current.preferences,
                      interests: parseCsv(event.target.value),
                    },
                  }))
                }
              />
            </label>
            <label className="text-sm text-white/70">
              Preferred locations (comma-separated)
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={preferredLocationsCsv}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    preferences: {
                      ...current.preferences,
                      preferredLocations: parseCsv(event.target.value),
                    },
                  }))
                }
              />
            </label>
            <label className="text-sm text-white/70 md:col-span-2">
              Objectives (comma-separated)
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={objectivesCsv}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    preferences: {
                      ...current.preferences,
                      objectives: parseCsv(event.target.value),
                    },
                  }))
                }
              />
            </label>
            <label className="text-sm text-white/70 md:col-span-2">
              Intro/profile text
              <textarea
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2 min-h-24"
                value={profile.preferences.introText}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    preferences: {
                      ...current.preferences,
                      introText: event.target.value,
                    },
                  }))
                }
              />
            </label>
            <fieldset className="text-sm text-white/70">
              <legend className="mb-1">Meeting formats (one or more)</legend>
              <div className="flex flex-wrap gap-3">
                {[
                  { value: 'video', label: 'Video' },
                  { value: 'voice', label: 'Voice' },
                  { value: 'in-person', label: 'In person' },
                  { value: 'no-preference', label: 'No preference' },
                ].map((opt) => {
                  const selected = profile.preferences.meetingFormat.includes(opt.value);
                  return (
                    <label key={opt.value} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() =>
                          updateProfile((current) => {
                            const prev = current.preferences.meetingFormat;
                            const next = prev.includes(opt.value)
                              ? prev.filter((v) => v !== opt.value)
                              : [...prev, opt.value];
                            return {
                              ...current,
                              preferences: {
                                ...current.preferences,
                                meetingFormat: next.length ? next : ['video'],
                              },
                            };
                          })
                        }
                      />
                      {opt.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <label className="text-sm text-white/70">
              Blocked user ids (comma-separated)
              <input
                className="mt-1 w-full bg-black/30 border border-white/15 rounded px-3 py-2"
                value={blockedCsv}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    preferences: {
                      ...current.preferences,
                      blockedUserIds: parseCsv(event.target.value),
                    },
                  }))
                }
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-5 text-sm">
            <label className="inline-flex items-center gap-2 text-white/75">
              <input
                type="checkbox"
                checked={profile.user.isActive}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    user: {
                      ...current.user,
                      isActive: event.target.checked,
                    },
                  }))
                }
              />
              Active user
            </label>
            <label className="inline-flex items-center gap-2 text-white/75">
              <input
                type="checkbox"
                checked={profile.user.matchingEnabled}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    user: {
                      ...current.user,
                      matchingEnabled: event.target.checked,
                    },
                  }))
                }
              />
              Matching enabled
            </label>
            <label className="inline-flex items-center gap-2 text-white/75">
              <input
                type="checkbox"
                checked={profile.preferences.localOnly}
                onChange={(event) =>
                  updateProfile((current) => ({
                    ...current,
                    preferences: {
                      ...current.preferences,
                      localOnly: event.target.checked,
                    },
                  }))
                }
              />
              Local-only matches
            </label>
          </div>

          <div className="border border-white/10 rounded-lg p-4 bg-black/20">
            <h3 className="text-sm font-semibold mb-3">Availability slots</h3>

            <div className="flex flex-wrap gap-2 mb-3">
              {profile.availability.map((slot, index) => (
                <div key={`${slot.dayOfWeek}-${slot.startHour}-${slot.endHour}-${index}`} className="text-xs px-2 py-1 rounded bg-white/10 border border-white/20">
                  {formatSlot(slot.dayOfWeek, slot.startHour, slot.endHour)}
                  <button
                    className="ml-2 text-white/60 hover:text-white"
                    onClick={() =>
                      updateProfile((current) => ({
                        ...current,
                        availability: current.availability.filter((_, availabilityIndex) => availabilityIndex !== index),
                      }))
                    }
                  >
                    x
                  </button>
                </div>
              ))}
              {profile.availability.length === 0 && <p className="text-sm text-white/55">No availability slots configured.</p>}
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <label className="text-xs text-white/70">
                Day
                <select
                  className="block mt-1 bg-black/30 border border-white/20 rounded px-2 py-1"
                  value={newSlot.dayOfWeek}
                  onChange={(event) =>
                    setNewSlot((current) => ({
                      ...current,
                      dayOfWeek: Number(event.target.value),
                    }))
                  }
                >
                  {DAY_OPTIONS.map((day) => (
                    <option key={day.value} value={day.value}>
                      {day.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs text-white/70">
                Start
                <input
                  type="number"
                  min={0}
                  max={23}
                  className="block mt-1 w-20 bg-black/30 border border-white/20 rounded px-2 py-1"
                  value={newSlot.startHour}
                  onChange={(event) =>
                    setNewSlot((current) => ({
                      ...current,
                      startHour: Number(event.target.value),
                    }))
                  }
                />
              </label>

              <label className="text-xs text-white/70">
                End
                <input
                  type="number"
                  min={1}
                  max={24}
                  className="block mt-1 w-20 bg-black/30 border border-white/20 rounded px-2 py-1"
                  value={newSlot.endHour}
                  onChange={(event) =>
                    setNewSlot((current) => ({
                      ...current,
                      endHour: Number(event.target.value),
                    }))
                  }
                />
              </label>

              <button
                onClick={addSlot}
                className="px-3 py-2 text-xs rounded bg-white/10 border border-white/20 hover:bg-white/20"
              >
                Add slot
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              disabled={isSaving}
              onClick={handleSave}
              className="px-4 py-2 rounded-md bg-[#7FFF00]/15 border border-[#7FFF00]/35 text-[#c9ff87] disabled:opacity-50"
            >
              Save onboarding/settings
            </button>
            {message && <p className="text-sm text-white/75">{message}</p>}
          </div>
        </section>
      )}
    </div>
  );
}
