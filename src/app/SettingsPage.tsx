import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
  User, Calendar, Target, Bell,
  Upload, X, Plus, ChevronDown, Heart,
  MessageCircle, Users, Globe, Check
} from 'lucide-react';
import ReletheLogo from '../imports/ReletheLogo';
import svgPathsBack from "../imports/svg-9x8xqlgryp";
import GoogleCalendarIcon from '../imports/Container-120-16';
import GoogleIcon from '../imports/Container-120-20';
import AppleIcon from '../imports/Container-120-24';
import { toast } from 'sonner';
import { useAuth } from './context/AuthContext';
import { getUserProfile, saveUserProfile } from './api';
import { supabase } from '../lib/supabase';

// ── availability helpers ───────────────────────────────────────────────────────

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function parseAmPmHour(label: string): number {
  const [timePart, period] = label.split(' ');
  const [h] = timePart.split(':').map(Number);
  if (period === 'AM') return h === 12 ? 0 : h;
  return h === 12 ? 12 : h + 12;
}

function hourToAmPm(h: number): string {
  if (h === 0) return '12:00 AM';
  if (h === 12) return '12:00 PM';
  return h < 12 ? `${h}:00 AM` : `${h - 12}:00 PM`;
}

function slotsToAvailability(
  slots: Array<{ dayOfWeek: number; startTime: string }>,
): AvailabilityData {
  const result: AvailabilityData = Object.fromEntries(DAY_NAMES.map((d) => [d, []]));
  for (const slot of slots) {
    const day = DAY_NAMES[slot.dayOfWeek];
    if (!day) continue;
    const [h] = slot.startTime.split(':').map(Number);
    result[day].push(hourToAmPm(h));
  }
  return result;
}

function availabilityToSlots(
  av: AvailabilityData,
  timezone: string,
): Array<{ dayOfWeek: number; startHour: number; endHour: number; timezone: string }> {
  const out: Array<{ dayOfWeek: number; startHour: number; endHour: number; timezone: string }> = [];
  for (let i = 0; i < DAY_NAMES.length; i++) {
    for (const label of av[DAY_NAMES[i]] ?? []) {
      const h = parseAmPmHour(label);
      out.push({ dayOfWeek: i, startHour: h, endHour: h + 1, timezone });
    }
  }
  return out;
}

// ── meeting format helpers ─────────────────────────────────────────────────────
// #76.2: multi-select — backend stores as JSONB array. Default ['video'] so
// new users still match the existing video-default cohort.

const MEETING_FORMAT_VALUES = ['video', 'voice', 'in-person', 'no-preference'];

function normalizeMeetingFormat(input: unknown): string[] {
  const raw = Array.isArray(input)
    ? input
    : typeof input === 'string' && input
      ? [input]
      : [];
  const cleaned = [...new Set(
    raw.map((v) => String(v).trim().toLowerCase()).filter((v) => MEETING_FORMAT_VALUES.includes(v)),
  )];
  return cleaned.length ? cleaned : ['video'];
}

// ── meeting frequency helpers ──────────────────────────────────────────────────

const FREQUENCY_LABEL_TO_VALUE: Record<string, string> = {
  'Every week': 'every_week',
  'Every two weeks': 'every_two_weeks',
  'Once a month': 'monthly',
  'Twice a month': 'twice_monthly',
};
const FREQUENCY_VALUE_TO_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(FREQUENCY_LABEL_TO_VALUE).map(([k, v]) => [v, k]),
);

// ── goals label helpers ────────────────────────────────────────────────────────

const GOAL_LABELS = [
  'Brainstorm with peers',
  'Business development',
  'Meet interesting people',
  'Find a co-founder',
  'Get career advice',
  'Find collaborators',
  'Share knowledge',
];

type SectionType = 'account' | 'availability' | 'goals' | 'notifications';

interface AvailabilityData {
  [key: string]: string[];
}

interface NotificationGroup {
  id: string;
  title: string;
  icon: JSX.Element;
  items: NotificationItem[];
}

interface NotificationItem {
  title: string;
  desc: string;
  email: boolean;
  push: boolean;
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState<SectionType>('account');
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  // Account state
  const email = user?.email ?? '';
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [location, setLocation] = useState('');
  const [languages, setLanguages] = useState(['English', 'French']);
  const [languageInput, setLanguageInput] = useState('');
  const [dob, setDob] = useState('');
  const [connectedAccounts, setConnectedAccounts] = useState([
    { name: 'Google Calendar', icon: <GoogleCalendarIcon />, connected: true },
    { name: 'Google', icon: <GoogleIcon />, connected: false },
    { name: 'Apple', icon: <AppleIcon />, connected: false },
  ]);
  
  // Availability state
  const [availability, setAvailability] = useState<AvailabilityData>({
    Mon: [], Tue: [], Wed: [], Thu: [], Fri: [], Sat: [], Sun: [],
  });
  const [meetingFrequency, setMeetingFrequency] = useState('Every week');
  const [localMatchesOnly, setLocalMatchesOnly] = useState(false);
  const [pauseMeetings, setPauseMeetings] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState<{ day: string; x: number; y: number } | null>(null);
  
  // Goals state
  const [interests, setInterests] = useState<string[]>([]);
  const [interestInput, setInterestInput] = useState('');
  const [introText, setIntroText] = useState('');
  const [goals, setGoals] = useState([
    { icon: '🧠', label: 'Brainstorm with peers', active: false },
    { icon: '💼', label: 'Business development', active: false },
    { icon: '🌍', label: 'Meet interesting people', active: false },
    { icon: '🚀', label: 'Find a co-founder', active: false },
    { icon: '🎯', label: 'Get career advice', active: false },
    { icon: '📣', label: 'Find collaborators', active: false },
    { icon: '💡', label: 'Share knowledge', active: false },
  ]);
  const [learnAbout, setLearnAbout] = useState('');
  const [askAbout, setAskAbout] = useState('');
  const [whoToMeet, setWhoToMeet] = useState(3);
  const [whereBased, setWhereBased] = useState('Anywhere in the world');
  const [meetingFormat, setMeetingFormat] = useState<string[]>(['video']);
  
  // Notifications state
  const [openAccordions, setOpenAccordions] = useState<string[]>([]);
  const [notificationGroups, setNotificationGroups] = useState<NotificationGroup[]>([
    {
      id: 'engagement',
      title: 'Engagement',
      icon: <Heart size={14} strokeWidth={1.5} />,
      items: [
        { title: 'Echoes', desc: 'When someone echoes your post', email: true, push: true },
        { title: 'Replies', desc: 'When someone replies to your post', email: true, push: true },
        { title: 'Mentions', desc: 'When someone mentions you', email: true, push: true },
        { title: 'Follows', desc: 'When someone follows you', email: true, push: true },
      ]
    },
    {
      id: 'messaging',
      title: 'Messaging',
      icon: <MessageCircle size={14} strokeWidth={1.5} />,
      items: [
        { title: 'New messages', desc: 'When you receive a message', email: true, push: true },
        { title: 'Message requests', desc: 'When a new match messages you first', email: true, push: true },
      ]
    },
    {
      id: 'matches',
      title: 'Match updates',
      icon: <Users size={14} strokeWidth={1.5} />,
      items: [
        { title: 'New suggestions', desc: 'Your weekly suggestions are ready', email: true, push: true },
        { title: 'Introduction set', desc: 'When Relethe schedules your introduction', email: true, push: true },
        { title: 'Meeting reminder', desc: '24 hours before a scheduled meeting', email: true, push: true },
      ]
    },
    {
      id: 'community',
      title: 'Rooms',
      icon: <Globe size={14} strokeWidth={1.5} />,
      items: [
        { title: 'Room invites', desc: 'When you get invited to a room', email: true, push: true },
        { title: 'Relethe updates', desc: 'Product news and feature announcements', email: true, push: true },
      ]
    },
  ]);

  const MAX_SLOTS = 5;
  const TIME_OPTIONS = ['6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', '10:00 PM'];

  const totalSlots = () => Object.values(availability).reduce((sum, times) => sum + times.length, 0);
  const markDirty = () => setIsDirty(true);

  // ── load profile ─────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      try {
        const profile = await getUserProfile(user.id) as unknown as Record<string, unknown> | undefined;
        if (!profile) return;

        const u = profile.user as Record<string, unknown> | undefined;
        const p = profile.preferences as Record<string, unknown> | undefined;
        const av = profile.availability as Array<Record<string, unknown>> | undefined;

        if (u?.location) setLocation(u.location as string);
        if (typeof u?.avatarUrl === 'string') setAvatarUrl(u.avatarUrl as string);
        if (u?.matchingEnabled === false) setPauseMeetings(true);
        if (typeof u?.dob === 'string') setDob(u.dob as string);

        if (p?.localOnly) setLocalMatchesOnly(p.localOnly as boolean);
        if (Array.isArray(p?.interests) && p.interests.length) setInterests(p.interests as string[]);
        if (p?.introText) setIntroText(p.introText as string);
        if (p?.meetingFormat !== undefined) setMeetingFormat(normalizeMeetingFormat(p.meetingFormat));
        if (Array.isArray(p?.matchIntent)) {
          const active = new Set(p.matchIntent as string[]);
          setGoals((prev) => prev.map((g) => ({ ...g, active: active.has(g.label) })));
        }
        if (Array.isArray(p?.preferredLocations) && (p.preferredLocations as string[]).length) {
          setWhereBased((p.preferredLocations as string[])[0]);
        }
        if (Array.isArray(p?.languages) && (p.languages as string[]).length) {
          setLanguages(p.languages as string[]);
        }
        if (typeof p?.meetingFrequency === 'string' && FREQUENCY_VALUE_TO_LABEL[p.meetingFrequency as string]) {
          setMeetingFrequency(FREQUENCY_VALUE_TO_LABEL[p.meetingFrequency as string]);
        }
        if (typeof p?.learnAbout === 'string') setLearnAbout(p.learnAbout as string);
        if (typeof p?.askAbout === 'string') setAskAbout(p.askAbout as string);
        if (Number.isInteger(p?.whoToMeet)) setWhoToMeet(p.whoToMeet as number);
        if (p?.notificationPrefs && typeof p.notificationPrefs === 'object') {
          const np = p.notificationPrefs as Record<string, Record<string, { email?: boolean; push?: boolean }>>;
          setNotificationGroups((prev) => prev.map((g) => {
            const saved = np[g.id];
            if (!saved) return g;
            return {
              ...g,
              items: g.items.map((item) => {
                const ch = saved[item.title];
                if (!ch) return item;
                return {
                  ...item,
                  email: ch.email === undefined ? item.email : Boolean(ch.email),
                  push: ch.push === undefined ? item.push : Boolean(ch.push),
                };
              }),
            };
          }));
        }

        if (Array.isArray(av) && av.length) {
          setAvailability(slotsToAvailability(av as Array<{ dayOfWeek: number; startTime: string }>));
        }
      } catch {
        // Profile not found yet — first login, use empty defaults
      }
    })();
  }, [user?.id]);

  // ── save / discard ────────────────────────────────────────────────────────────

  const saveChanges = async () => {
    if (!user?.id) return;
    setSaving(true);
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const notificationPrefs = Object.fromEntries(
        notificationGroups.map((g) => [
          g.id,
          Object.fromEntries(g.items.map((item) => [item.title, { email: item.email, push: item.push }])),
        ]),
      );

      await saveUserProfile(
        user.id,
        {
          user: {
            id: user.id,
            location,
            avatarUrl,
            matchingEnabled: !pauseMeetings,
            timezone,
            dob: dob || null,
          },
          preferences: {
            interests,
            introText,
            localOnly: localMatchesOnly,
            meetingFormat,
            matchIntent: goals.filter((g) => g.active).map((g) => g.label),
            preferredLocations: whereBased === 'Anywhere in the world' ? [] : [whereBased],
            languages,
            meetingFrequency: FREQUENCY_LABEL_TO_VALUE[meetingFrequency] ?? 'every_week',
            learnAbout,
            askAbout,
            whoToMeet,
            notificationPrefs,
          },
          availability: availabilityToSlots(availability, timezone),
        } as never,
      );

      setIsDirty(false);
      toast.success('Changes saved');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const discardChanges = () => {
    setIsDirty(false);
    toast.info('Changes discarded');
  };

  // #78.2 — uploads the picked image to the `avatars` Supabase Storage bucket
  // under {userId}/avatar.{ext}. Bucket is configured public-read + owner-write
  // (RLS in the migration), so we just write the public URL into the user row.
  const handleAvatarFile = async (file: File) => {
    if (!user?.id) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Pick an image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB.');
      return;
    }
    setAvatarUploading(true);
    try {
      const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
      const path = `${user.id}/avatar.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      // Append a cache-buster so the new image renders immediately even though
      // the URL itself is stable across overwrites.
      const url = `${data.publicUrl}?v=${Date.now()}`;
      setAvatarUrl(url);
      markDirty();
      toast.success('Photo updated. Save to keep it.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setAvatarUploading(false);
    }
  };

  const addLanguage = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && languageInput.trim()) {
      e.preventDefault();
      setLanguages([...languages, languageInput.trim()]);
      setLanguageInput('');
      markDirty();
    }
  };

  const removeLanguage = (index: number) => {
    setLanguages(languages.filter((_, i) => i !== index));
    markDirty();
  };

  const addInterest = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && interestInput.trim()) {
      e.preventDefault();
      setInterests([...interests, interestInput.trim()]);
      setInterestInput('');
      markDirty();
    }
  };

  const removeInterest = (index: number) => {
    setInterests(interests.filter((_, i) => i !== index));
    markDirty();
  };

  const toggleGoal = (index: number) => {
    setGoals(goals.map((g, i) => i === index ? { ...g, active: !g.active } : g));
    markDirty();
  };

  const toggleConnection = (index: number) => {
    setConnectedAccounts(connectedAccounts.map((acc, i) => 
      i === index ? { ...acc, connected: !acc.connected } : acc
    ));
    markDirty();
  };

  const addTimeSlot = (day: string, time: string) => {
    setAvailability({
      ...availability,
      [day]: [...availability[day], time]
    });
    setShowTimePicker(null);
    markDirty();
  };

  const removeTimeSlot = (day: string, time: string) => {
    setAvailability({
      ...availability,
      [day]: availability[day].filter(t => t !== time)
    });
    markDirty();
  };

  const toggleAccordion = (id: string) => {
    setOpenAccordions(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleNotification = (groupId: string, itemIndex: number, type: 'email' | 'push') => {
    setNotificationGroups(groups => 
      groups.map(g => {
        if (g.id === groupId) {
          return {
            ...g,
            items: g.items.map((item, i) => 
              i === itemIndex ? { ...item, [type]: !item[type] } : item
            )
          };
        }
        return g;
      })
    );
    markDirty();
  };

  const turnOffAllInGroup = (groupId: string) => {
    setNotificationGroups(groups => 
      groups.map(g => {
        if (g.id === groupId) {
          return {
            ...g,
            items: g.items.map(item => ({ ...item, email: false, push: false }))
          };
        }
        return g;
      })
    );
    markDirty();
  };

  const sections = [
    { id: 'account' as SectionType, label: 'Account', icon: <User size={14} strokeWidth={1.5} /> },
    { id: 'availability' as SectionType, label: 'Availability', icon: <Calendar size={14} strokeWidth={1.5} /> },
    { id: 'goals' as SectionType, label: 'Goals', icon: <Target size={14} strokeWidth={1.5} /> },
    { id: 'notifications' as SectionType, label: 'Notifications', icon: <Bell size={14} strokeWidth={1.5} /> },
  ];

  const meetingFormatOptions = [
    { title: 'Video call', desc: '30-min video call' },
    { title: 'Voice call', desc: 'Audio only, no video' },
    { title: 'In person', desc: 'Meet locally when possible' },
    { title: 'No preference', desc: 'Open to any format' },
  ];

  const whoToMeetOptions = [
    'Someone in the same field as me',
    'Someone in an adjacent or similar field',
    'Someone I can talk about career strategy with',
    'Anyone who I can have an interesting conversation with',
    'Someone building a company or product',
    'A potential mentor or mentee',
  ];

  // Close time picker when clicking outside
  useEffect(() => {
    const handleClick = () => setShowTimePicker(null);
    if (showTimePicker) {
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [showTimePicker]);

  return (
    <div className="h-screen flex flex-col bg-black">
      {/* Top Navigation */}
      <header className="sticky top-0 z-10 bg-black border-b border-[#1a1a1a]">
        <div className="px-4 sm:px-12 h-14 flex items-center justify-between gap-4">
          {/* Logo */}
          <button 
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-white text-sm tracking-[0.3em] uppercase font-light font-display hover:opacity-70 cursor-pointer transition-opacity"
          >
            <div className="w-5 h-5">
              <ReletheLogo />
            </div>
            LETHE
          </button>

          {/* Back Button */}
          <button 
            onClick={() => navigate("/feed")}
            className="flex items-center gap-3 text-[#6b6b6b] hover:opacity-70 cursor-pointer transition-opacity"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
              <path d={svgPathsBack.p543f5c0} stroke="#6B6B6B" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="font-['Inter'] font-light leading-[16.5px] text-[12px] tracking-[3.3px] uppercase">BACK</span>
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 min-h-0 gap-4 px-12 py-5">
        {/* Sidebar */}
        <aside className="w-[320px] min-w-[320px] flex-shrink-0 bg-[#0b0e0b] border border-white/[0.07] rounded-2xl overflow-hidden self-start">
          <div className="p-4 pb-4 border-b border-white/[0.07]">
            <div className="font-['Cormorant_Garamond'] text-[13px] italic text-white/52">
              Settings
            </div>
          </div>
          
          <nav className="py-2">
            {sections.map(section => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center gap-[10px] px-5 py-[10px] transition-all border-l-2 ${
                  activeSection === section.id
                    ? 'bg-[#7FFF00]/[0.08] border-l-[#7FFF00] text-white/90'
                    : 'border-l-transparent text-white/[0.25] hover:bg-white/[0.07] hover:text-white/45'
                }`}
              >
                <span className={activeSection === section.id ? 'text-[#7FFF00]/70' : 'text-white/[0.25]'}>
                  {section.icon}
                </span>
                <span className="font-['Inter'] text-[14px] font-normal">
                  {section.label}
                </span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className={`flex-1 min-w-0 overflow-y-auto ${isDirty ? 'pb-24' : ''}`} style={{ scrollbarWidth: 'none' }}>
          <div className="w-full">
            {/* Account Section */}
            {activeSection === 'account' && (
              <div className="bg-[#0b0e0b] border border-white/[0.07] rounded-2xl overflow-hidden">
                {/* Header */}
                <div className="px-7 pt-[22px] pb-[22px] border-b border-white/[0.07]">
                  <h2 className="font-['Cormorant_Garamond'] text-[20px] font-normal text-white/88 mb-[5px]">
                    Account
                  </h2>
                  <p className="text-[12px] font-light text-white/[0.25] leading-[1.6]">
                    Manage your account details, connected services, and security.
                  </p>
                </div>

                {/* Fields Section */}
                <div className="px-7 py-[22px] border-b border-white/[0.07]">
                  <div className="mb-[18px]">
                    <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      Profile photo
                    </label>
                    <div className="flex items-center gap-4">
                      <div className="w-[68px] h-[68px] rounded-full bg-[#1a2a1a] border border-[#7FFF00]/[0.15] overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[18px] font-semibold text-[#7FFF00]/60 font-['Cormorant_Garamond']">
                            {(email?.split('@')[0]?.slice(0, 2) ?? '?').toUpperCase()}
                          </span>
                        )}
                      </div>
                      <label className="cursor-pointer px-[14px] py-[7px] rounded-lg bg-white/[0.07] border border-white/[0.12] text-[12px] font-semibold tracking-[0.1em] uppercase text-white/52 transition-all hover:bg-white/[0.12] hover:text-white/88 inline-flex items-center gap-2">
                        <Upload size={12} strokeWidth={1.8} />
                        {avatarUploading ? 'Uploading…' : 'Upload'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleAvatarFile(file);
                            e.target.value = '';
                          }}
                          disabled={avatarUploading}
                        />
                      </label>
                      {avatarUrl && (
                        <button
                          onClick={() => { setAvatarUrl(null); markDirty(); }}
                          className="text-[12px] font-medium text-white/[0.35] hover:text-white/70 transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="text-[11px] font-light text-white/[0.25] mt-2 leading-[1.5]">
                      JPG or PNG, under 5MB. Public on your Relethe profile.
                    </div>
                  </div>

                  <div className="mb-[18px]">
                    <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      Email address
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="email"
                        value={email}
                        readOnly
                        className="flex-1 bg-black border border-white/[0.12] rounded-[10px] px-[14px] py-[11px] text-[13px] font-light text-white/88 outline-none opacity-60 cursor-default"
                      />
                      <div className="px-3 py-[5px] rounded-lg bg-white/[0.07] border border-white/[0.12] text-[12px] font-medium tracking-[0.08em] uppercase text-white/[0.25] whitespace-nowrap">
                        verified
                      </div>
                    </div>
                  </div>

                  <div className="mb-[18px]">
                    <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      Location
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => { setLocation(e.target.value); markDirty(); }}
                      className="w-full bg-black border border-white/[0.12] rounded-[10px] px-[14px] py-[11px] text-[13px] font-light text-white/88 outline-none transition-colors focus:border-[#7FFF00]/30 placeholder:text-white/[0.25]"
                    />
                  </div>

                  <div className="mb-[18px]">
                    <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      Languages
                    </label>
                    <div className="flex flex-wrap gap-[6px] p-[10px] bg-black border border-white/[0.12] rounded-[10px] min-h-[44px] focus-within:border-[#7FFF00]/30 transition-colors">
                      {languages.map((lang, i) => (
                        <div key={i} className="flex items-center gap-[5px] px-[10px] py-1 rounded-full bg-white/[0.07] border border-white/[0.12] text-[12px] text-white/52">
                          {lang}
                          <button onClick={() => removeLanguage(i)} className="text-white/[0.25] hover:text-white/88 transition-colors">
                            <X size={12} strokeWidth={2} />
                          </button>
                        </div>
                      ))}
                      <input
                        type="text"
                        value={languageInput}
                        onChange={(e) => setLanguageInput(e.target.value)}
                        onKeyDown={addLanguage}
                        placeholder="Add language..."
                        className="flex-1 min-w-[80px] bg-transparent border-none outline-none text-[12px] text-white/88 placeholder:text-white/[0.25]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      Date of birth
                    </label>
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => { setDob(e.target.value); markDirty(); }}
                      className="w-full bg-black border border-white/[0.12] rounded-[10px] px-[14px] py-[11px] text-[13px] font-light text-white/88 outline-none transition-colors focus:border-[#7FFF00]/30"
                    />
                  </div>
                </div>

                {/* Connected Accounts */}
                <div className="px-7 py-[22px] border-b border-white/[0.07]">
                  <div className="text-[12px] font-semibold tracking-[0.22em] uppercase text-white/[0.25] mb-[14px]">
                    Connected accounts
                  </div>
                  {connectedAccounts.map((account, i) => (
                    <div key={i} className="flex items-center gap-3 py-[14px] border-b border-white/[0.07] last:border-0">
                      <div className="w-10 h-10 flex-shrink-0">
                        {account.icon}
                      </div>
                      <div className="flex-1 text-[13px] font-normal text-white/88">
                        {account.name}
                      </div>
                      <button
                        onClick={() => toggleConnection(i)}
                        className={`px-[14px] py-[7px] rounded-lg text-[12px] font-semibold tracking-[0.1em] uppercase transition-all whitespace-nowrap ${
                          account.connected
                            ? 'bg-[#7FFF00]/[0.08] border border-[#7FFF00]/20 text-[#7FFF00]/60'
                            : 'bg-white/[0.07] border border-white/[0.12] text-white/52 hover:bg-white/[0.06] hover:text-white/88'
                        }`}
                      >
                        {account.connected ? 'Connected' : 'Connect'}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Password */}
                <div className="px-7 py-[22px] border-b border-white/[0.07]">
                  <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                    Password
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      value="••••••••••"
                      readOnly
                      className="flex-1 bg-black border border-white/[0.12] rounded-[10px] px-[14px] py-[11px] text-[13px] font-light text-white/88 outline-none"
                    />
                    <button
                      onClick={() => toast.success('Password update email sent')}
                      className="px-[14px] py-[7px] rounded-lg bg-white/[0.07] border border-white/[0.12] text-[12px] font-semibold tracking-[0.1em] uppercase text-white/52 transition-all hover:bg-white/[0.06] hover:text-white/88 whitespace-nowrap"
                    >
                      Update
                    </button>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="px-7 py-[22px] bg-[#FF4D4D]/[0.03]">
                  <div className="text-[12px] font-semibold tracking-[0.1em] uppercase text-[#FF4D4D]/60 mb-3">
                    Danger zone
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3 border-b border-[#FF4D4D]/[0.08]">
                    <div>
                      <div className="text-[13px] font-normal text-white/88 mb-[2px]">
                        Deactivate account
                      </div>
                      <div className="text-[12px] font-light text-white/[0.25] leading-[1.5]">
                        Pause your account. You can reactivate anytime.
                      </div>
                    </div>
                    <button
                      onClick={() => toast.info('Deactivation flow would open here')}
                      className="px-4 py-2 rounded-lg bg-transparent border border-[#FF4D4D]/25 text-[12px] font-medium tracking-[0.06em] text-[#FF4D4D]/60 transition-all hover:bg-[#FF4D4D]/[0.08] hover:border-[#FF4D4D]/40 hover:text-[#FF4D4D]/85 whitespace-nowrap flex-shrink-0"
                    >
                      Deactivate
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-4 pt-3">
                    <div>
                      <div className="text-[13px] font-normal text-white/88 mb-[2px]">
                        Delete account
                      </div>
                      <div className="text-[12px] font-light text-white/[0.25] leading-[1.5]">
                        Permanently delete your account and all data. This cannot be undone.
                      </div>
                    </div>
                    <button
                      onClick={() => toast.error('Deletion confirmation would open here')}
                      className="px-4 py-2 rounded-lg bg-transparent border border-[#FF4D4D]/25 text-[12px] font-medium tracking-[0.06em] text-[#FF4D4D]/60 transition-all hover:bg-[#FF4D4D]/[0.08] hover:border-[#FF4D4D]/40 hover:text-[#FF4D4D]/85 whitespace-nowrap flex-shrink-0"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Availability Section */}
            {activeSection === 'availability' && (
              <div className="bg-[#0b0e0b] border border-white/[0.07] rounded-2xl overflow-hidden">
                <div className="px-7 pt-[22px] pb-[22px] border-b border-white/[0.07]">
                  <h2 className="font-['Cormorant_Garamond'] text-[20px] font-normal text-white/88 mb-[5px]">
                    Availability
                  </h2>
                  <p className="text-[12px] font-light text-white/[0.25] leading-[1.6]">
                    Set when you're available for introductions and how often you want to meet.
                  </p>
                </div>

                <div className="px-7 py-[22px] border-b border-white/[0.07]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25]">
                      Meeting times
                    </span>
                    <span className={`text-[12px] font-normal tracking-[0.04em] ${totalSlots() >= MAX_SLOTS ? 'text-[#7FFF00]/60' : 'text-white/[0.25]'}`}>
                      <strong className="font-semibold">{totalSlots()}</strong> of 5 slots used
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-[6px] mb-[10px] relative">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].slice(0, 4).map(day => (
                      <div key={day} className="bg-black border border-white/[0.07] rounded-[10px] overflow-hidden">
                        <div className="px-[10px] py-2 border-b border-white/[0.07] flex items-center justify-between">
                          <span className="text-[12px] font-semibold tracking-[0.16em] uppercase text-white/[0.25]">
                            {day}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (totalSlots() < MAX_SLOTS) {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setShowTimePicker({ day, x: rect.left - 60, y: rect.bottom + 4 });
                              } else {
                                toast.error('5 slot limit reached. Remove a time first.');
                              }
                            }}
                            disabled={totalSlots() >= MAX_SLOTS}
                            className={`w-[14px] h-[14px] flex items-center justify-center transition-colors ${
                              totalSlots() >= MAX_SLOTS 
                                ? 'text-white/[0.25] opacity-25 cursor-not-allowed' 
                                : 'text-white/[0.25] hover:text-[#7FFF00]'
                            }`}
                            title={totalSlots() >= MAX_SLOTS ? 'Limit reached (5 max)' : 'Add time'}
                          >
                            <Plus size={14} strokeWidth={2} />
                          </button>
                        </div>
                        <div className="px-2 py-[6px] flex flex-col gap-1 min-h-2">
                          {availability[day].map((time, i) => (
                            <div
                              key={i}
                              onClick={() => removeTimeSlot(day, time)}
                              className="flex items-center justify-between gap-1 px-1 py-[2px] rounded-[5px] cursor-pointer transition-colors hover:bg-white/[0.05] group"
                            >
                              <div className="flex items-center gap-1">
                                <div className="w-[3px] h-[3px] rounded-full bg-[#7FFF00]/35 flex-shrink-0" />
                                <span className="text-[12px] font-normal text-[#7FFF00]/65">{time}</span>
                              </div>
                              <X size={12} strokeWidth={2.5} className="text-white/[0.25] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-[6px] mb-[10px]">
                    {['Fri', 'Sat', 'Sun'].map(day => (
                      <div key={day} className="bg-black border border-white/[0.07] rounded-[10px] overflow-hidden">
                        <div className="px-[10px] py-2 border-b border-white/[0.07] flex items-center justify-between">
                          <span className="text-[12px] font-semibold tracking-[0.16em] uppercase text-white/[0.25]">
                            {day}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (totalSlots() < MAX_SLOTS) {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setShowTimePicker({ day, x: rect.left - 60, y: rect.bottom + 4 });
                              } else {
                                toast.error('5 slot limit reached. Remove a time first.');
                              }
                            }}
                            disabled={totalSlots() >= MAX_SLOTS}
                            className={`w-[14px] h-[14px] flex items-center justify-center transition-colors ${
                              totalSlots() >= MAX_SLOTS 
                                ? 'text-white/[0.25] opacity-25 cursor-not-allowed' 
                                : 'text-white/[0.25] hover:text-[#7FFF00]'
                            }`}
                            title={totalSlots() >= MAX_SLOTS ? 'Limit reached (5 max)' : 'Add time'}
                          >
                            <Plus size={14} strokeWidth={2} />
                          </button>
                        </div>
                        <div className="px-2 py-[6px] flex flex-col gap-1 min-h-2">
                          {availability[day].map((time, i) => (
                            <div
                              key={i}
                              onClick={() => removeTimeSlot(day, time)}
                              className="flex items-center justify-between gap-1 px-1 py-[2px] rounded-[5px] cursor-pointer transition-colors hover:bg-white/[0.05] group"
                            >
                              <div className="flex items-center gap-1">
                                <div className="w-[3px] h-[3px] rounded-full bg-[#7FFF00]/35 flex-shrink-0" />
                                <span className="text-[12px] font-normal text-[#7FFF00]/65">{time}</span>
                              </div>
                              <X size={12} strokeWidth={2.5} className="text-white/[0.25] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="text-[12px] font-light text-white/[0.25] mt-[2px]">
                    Hover a time to remove it. Max 5 slots across all days.
                  </div>

                  <div className="mt-[18px]">
                    <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      Meeting frequency
                    </label>
                    <select
                      value={meetingFrequency}
                      onChange={(e) => { setMeetingFrequency(e.target.value); markDirty(); }}
                      className="w-full bg-black border border-white/[0.12] rounded-[10px] px-[14px] py-[11px] text-[13px] font-light text-white/88 outline-none transition-colors focus:border-[#7FFF00]/30 appearance-none bg-[url('data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.25)%22%20stroke-width%3D%221.5%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M6%209l6%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_12px_center] bg-[length:16px]"
                    >
                      <option>Every week</option>
                      <option>Every two weeks</option>
                      <option>Once a month</option>
                      <option>Twice a month</option>
                    </select>
                  </div>
                </div>

                <div className="px-7 py-[22px]">
                  <div className="flex items-start justify-between gap-4 py-4">
                    <div className="flex-1">
                      <div className="text-[13px] font-medium text-white/88 mb-[3px]">
                        Meet local matches only
                      </div>
                      <div className="text-[12px] font-light text-white/[0.25] leading-[1.6]">
                        Only get introduced to people in your area.
                      </div>
                    </div>
                    <button
                      onClick={() => { setLocalMatchesOnly(!localMatchesOnly); markDirty(); }}
                      className={`relative w-9 h-[22px] rounded-full transition-colors flex-shrink-0 mt-[2px] ${
                        localMatchesOnly ? 'bg-[#7FFF00]' : 'bg-white/10'
                      }`}
                    >
                      <div className={`absolute top-[3px] w-4 h-4 rounded-full transition-all ${
                        localMatchesOnly 
                          ? 'left-[18px] bg-[#050705]' 
                          : 'left-[3px] bg-white/40'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-start justify-between gap-4 py-4 border-t border-white/[0.07]">
                    <div className="flex-1">
                      <div className="text-[13px] font-medium text-white/88 mb-[3px]">
                        Pause meetings
                      </div>
                      <div className="text-[12px] font-light text-white/[0.25] leading-[1.6]">
                        Take a break from introductions. You can still message existing matches.
                      </div>
                    </div>
                    <button
                      onClick={() => { setPauseMeetings(!pauseMeetings); markDirty(); }}
                      className={`relative w-9 h-[22px] rounded-full transition-colors flex-shrink-0 mt-[2px] ${
                        pauseMeetings ? 'bg-[#7FFF00]' : 'bg-white/10'
                      }`}
                    >
                      <div className={`absolute top-[3px] w-4 h-4 rounded-full transition-all ${
                        pauseMeetings 
                          ? 'left-[18px] bg-[#050705]' 
                          : 'left-[3px] bg-white/40'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Goals Section */}
            {activeSection === 'goals' && (
              <div className="bg-[#0b0e0b] border border-white/[0.07] rounded-2xl overflow-hidden">
                <div className="px-7 pt-[22px] pb-[22px] border-b border-white/[0.07]">
                  <h2 className="font-['Cormorant_Garamond'] text-[20px] font-normal text-white/88 mb-[5px]">
                    Goals
                  </h2>
                  <p className="text-[12px] font-light text-white/[0.25] leading-[1.6]">
                    Help Relethe understand what you're looking for. This is never shared publicly.
                  </p>
                </div>

                {/* CEP Block */}
                <div className="px-7 py-[22px] border-b border-white/[0.07]">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-[13px] font-medium text-white/88">Preference Assistant (Prototype)</div>
                      <div className="text-[12px] font-light text-white/[0.25] mt-[2px]">Not used in the matching engine</div>
                    </div>
                  </div>
                  <div className="mt-3 rounded-xl bg-[#7FFF00]/[0.04] border border-[#7FFF00]/[0.12] px-5 py-4 flex items-start gap-4">
                    <div className="flex-1">
                      <div className="text-[13px] font-medium text-white/88 mb-[6px]">Exploratory premium concept</div>
                      <ul className="space-y-[5px]">
                        <li className="flex items-center gap-2 text-[12px] font-light text-white/[0.25]">
                          <div className="w-[3px] h-[3px] rounded-full bg-[#7FFF00]/40 flex-shrink-0" />
                          Placeholder assistant flow (prototype only)
                        </li>
                        <li className="flex items-center gap-2 text-[12px] font-light text-white/[0.25]">
                          <div className="w-[3px] h-[3px] rounded-full bg-[#7FFF00]/40 flex-shrink-0" />
                          Access all signals driving your match decisions
                        </li>
                        <li className="flex items-center gap-2 text-[12px] font-light text-white/[0.25]">
                          <div className="w-[3px] h-[3px] rounded-full bg-[#7FFF00]/40 flex-shrink-0" />
                          Get matched within your rooms and goals
                        </li>
                      </ul>
                    </div>
                    <button className="flex-shrink-0 px-4 py-2 rounded-lg bg-[#7FFF00]/[0.08] border border-[#7FFF00]/20 text-[12px] font-semibold tracking-[0.08em] uppercase text-[#7FFF00]/80 hover:bg-[#7FFF00]/[0.14] hover:text-[#7FFF00] transition-all whitespace-nowrap">
                      Go premium
                    </button>
                  </div>
                </div>

                <div className="px-7 py-[22px] border-b border-white/[0.07]">
                  <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                    Your interests
                  </label>
                  <div className="flex flex-wrap gap-[6px] p-[10px] bg-black border border-white/[0.12] rounded-[10px] min-h-[44px] focus-within:border-[#7FFF00]/30 transition-colors">
                    {interests.map((interest, i) => (
                      <div key={i} className="flex items-center gap-[5px] px-[10px] py-1 rounded-full bg-white/[0.07] border border-white/[0.12] text-[12px] text-white/52">
                        {interest}
                        <button onClick={() => removeInterest(i)} className="text-white/[0.25] hover:text-white/88 transition-colors">
                          <X size={12} strokeWidth={2} />
                        </button>
                      </div>
                    ))}
                    <input
                      type="text"
                      value={interestInput}
                      onChange={(e) => setInterestInput(e.target.value)}
                      onKeyDown={addInterest}
                      placeholder="Add interest..."
                      className="flex-1 min-w-[80px] bg-transparent border-none outline-none text-[12px] text-white/88 placeholder:text-white/[0.25]"
                    />
                  </div>
                </div>

                <div className="px-7 py-[22px] border-b border-white/[0.07]">
                  <div className="mb-[18px]">
                    <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      How would you like to be introduced?
                    </label>
                    <textarea
                      value={introText}
                      onChange={(e) => { setIntroText(e.target.value); markDirty(); }}
                      placeholder="e.g. I'm a product designer exploring the intersection of AI and human communication..."
                      className="w-full h-[90px] bg-black border border-white/[0.12] rounded-[10px] px-[14px] py-[11px] text-[13px] font-light text-white/88 outline-none transition-colors focus:border-[#7FFF00]/30 placeholder:text-white/[0.25] resize-none leading-[1.65]"
                    />
                    <div className="text-[12px] text-white/[0.25] mt-[6px] font-light">
                      This is what Relethe uses when introducing you — different from your public bio.
                    </div>
                  </div>

                  <div className="mb-[18px]">
                    <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      Your goals
                    </label>
                    <div className="flex flex-wrap gap-[7px] mb-[14px]">
                      {goals.map((goal, i) => (
                        <button
                          key={i}
                          onClick={() => toggleGoal(i)}
                          className={`flex items-center gap-[7px] px-[13px] py-2 rounded-[22px] transition-all ${
                            goal.active
                              ? 'bg-[#7FFF00]/[0.08] border border-[#7FFF00]/20'
                              : 'bg-white/[0.07] border border-white/[0.12] hover:border-white/[0.18]'
                          }`}
                        >
                          <span className="text-sm leading-none">{goal.icon}</span>
                          <span className={`text-[12px] font-normal ${goal.active ? 'text-white/88' : 'text-white/52'}`}>
                            {goal.label}
                          </span>
                          {goal.active && (
                            <X size={14} strokeWidth={2} className="text-white/[0.25]" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-[18px]">
                    <label className="flex items-center gap-[7px] text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      <span className="text-sm">🧩</span>
                      I'd like to learn about...
                    </label>
                    <textarea
                      value={learnAbout}
                      onChange={(e) => { setLearnAbout(e.target.value); markDirty(); }}
                      placeholder="e.g. I want to understand more about psychology."
                      className="w-full h-[76px] bg-black border border-white/[0.12] rounded-[10px] px-[14px] py-[11px] text-[13px] font-light text-white/88 outline-none transition-colors focus:border-[#7FFF00]/30 placeholder:text-white/[0.25] resize-none leading-[1.65]"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-[7px] text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      <span className="text-sm">💬</span>
                      Ask me about...
                    </label>
                    <textarea
                      value={askAbout}
                      onChange={(e) => { setAskAbout(e.target.value); markDirty(); }}
                      placeholder="e.g. Transitioning from agency to freelance, or building in public."
                      className="w-full h-[76px] bg-black border border-white/[0.12] rounded-[10px] px-[14px] py-[11px] text-[13px] font-light text-white/88 outline-none transition-colors focus:border-[#7FFF00]/30 placeholder:text-white/[0.25] resize-none leading-[1.65]"
                    />
                  </div>
                </div>

                <div className="px-7 py-[22px] border-b border-white/[0.07]">
                  <div className="mb-4">
                    <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      Who would you enjoy meeting most?
                    </label>
                    <div className="border border-white/[0.12] rounded-xl overflow-hidden">
                      {whoToMeetOptions.map((option, i) => (
                        <button
                          key={i}
                          onClick={() => { setWhoToMeet(i); markDirty(); }}
                          className={`w-full flex items-center justify-between px-4 py-[13px] transition-colors border-b border-white/[0.07] last:border-0 ${
                            whoToMeet === i
                              ? 'bg-[#7FFF00]/[0.08]'
                              : 'hover:bg-white/[0.07]'
                          }`}
                        >
                          <span className={`text-[13px] font-light ${whoToMeet === i ? 'text-white/88' : 'text-white/52'}`}>
                            {option}
                          </span>
                          <div className={`w-4 h-4 rounded-full border-[1.5px] flex items-center justify-center transition-all ${
                            whoToMeet === i
                              ? 'border-[#7FFF00] bg-[#7FFF00]'
                              : 'border-white/[0.18]'
                          }`}>
                            {whoToMeet === i && (
                              <div className="w-[5px] h-[5px] rounded-full bg-[#050705]" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[7px]">
                      Where are they based?
                    </label>
                    <select
                      value={whereBased}
                      onChange={(e) => { setWhereBased(e.target.value); markDirty(); }}
                      className="w-full bg-black border border-white/[0.12] rounded-[10px] px-[14px] py-[11px] text-[13px] font-light text-white/88 outline-none transition-colors focus:border-[#7FFF00]/30 appearance-none bg-[url('data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.25)%22%20stroke-width%3D%221.5%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M6%209l6%206%206-6%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[right_12px_center] bg-[length:16px]"
                    >
                      <option>Anywhere in the world</option>
                      <option>Africa</option>
                      <option>Asia</option>
                      <option>Europe</option>
                      <option>Latin America</option>
                      <option>Middle East</option>
                      <option>North America</option>
                      <option>Oceania</option>
                    </select>
                  </div>
                </div>

                <div className="px-7 py-[22px]">
                  <label className="block text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25] mb-[14px]">
                    Preferred meeting format
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {meetingFormatOptions.map((format, i) => {
                      const value = MEETING_FORMAT_VALUES[i];
                      const isSelected = meetingFormat.includes(value);
                      return (
                        <button
                          key={i}
                          onClick={() => {
                            setMeetingFormat((prev) => {
                              const next = prev.includes(value)
                                ? prev.filter((v) => v !== value)
                                : [...prev, value];
                              return next.length ? next : ['video'];
                            });
                            markDirty();
                          }}
                          className={`px-4 py-3 rounded-xl text-left transition-all ${
                            isSelected
                              ? 'bg-[#7FFF00]/[0.08] border-2 border-[#7FFF00]/25'
                              : 'bg-white/[0.07] border-2 border-white/[0.07] hover:border-white/[0.18]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-[3px]">
                            <div className="text-[12px] font-medium text-white/88">
                              {format.title}
                            </div>
                            {isSelected && (
                              <Check size={12} strokeWidth={2.5} className="text-[#7FFF00]/80" />
                            )}
                          </div>
                          <div className="text-[12px] font-light text-white/[0.25] leading-[1.5]">
                            {format.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-[11px] font-light text-white/[0.25] mt-2 leading-[1.5]">
                    Pick any combination. Match candidates need at least one overlapping format.
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Section */}
            {activeSection === 'notifications' && (
              <div className="bg-[#0b0e0b] border border-white/[0.07] rounded-2xl overflow-hidden">
                <div className="px-7 pt-[22px] pb-[22px] border-b border-white/[0.07]">
                  <h2 className="font-['Cormorant_Garamond'] text-[20px] font-normal text-white/88 mb-[5px]">
                    Notifications
                  </h2>
                  <p className="text-[12px] font-light text-white/[0.25] leading-[1.6]">
                    Choose what Relethe notifies you about and how.
                  </p>
                </div>

                {notificationGroups.map((group, gi) => (
                  <div key={group.id} className={`px-7 py-4 ${gi < notificationGroups.length - 1 ? 'border-b border-white/[0.07]' : ''}`}>
                    <button
                      onClick={() => toggleAccordion(group.id)}
                      className="w-full flex items-center gap-3 pb-3 hover:opacity-80 transition-opacity"
                    >
                      <div className="w-8 h-8 rounded-[10px] bg-white/[0.07] border border-white/[0.07] flex items-center justify-center text-white/[0.25] flex-shrink-0">
                        {group.icon}
                      </div>
                      <div className="flex-1 text-[13px] font-medium text-white/88 text-left">
                        {group.title}
                      </div>
                      <ChevronDown
                        size={16}
                        strokeWidth={1.5}
                        className={`text-white/[0.25] flex-shrink-0 transition-transform ${
                          openAccordions.includes(group.id) ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <div className={`overflow-hidden transition-all ${
                      openAccordions.includes(group.id) ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
                    }`}>
                      <div className="pt-1">
                        <div className="flex items-center px-0 py-2">
                          <div className="flex-1" />
                          <div className="w-[52px] text-center text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25]">
                            Email
                          </div>
                          <div className="w-[52px] text-center text-[12px] font-semibold tracking-[0.18em] uppercase text-white/[0.25]">
                            Push
                          </div>
                        </div>

                        {group.items.map((item, ii) => (
                          <div key={ii} className="flex items-center py-2 border-b border-white/[0.07] last:border-0">
                            <div className="flex-1">
                              <div className="text-[12px] font-medium text-white/88 mb-[2px]">
                                {item.title}
                              </div>
                              <div className="text-[12px] font-light text-white/[0.25]">
                                {item.desc}
                              </div>
                            </div>
                            <div className="w-[52px] flex justify-center">
                              <button
                                onClick={() => toggleNotification(group.id, ii, 'email')}
                                className={`w-[18px] h-[18px] rounded-[5px] border-[1.5px] flex items-center justify-center transition-all ${
                                  item.email
                                    ? 'bg-[#7FFF00] border-[#7FFF00]'
                                    : 'bg-transparent border-white/[0.18]'
                                }`}
                              >
                                {item.email && (
                                  <Check size={12} strokeWidth={2} className="text-[#050705]" />
                                )}
                              </button>
                            </div>
                            <div className="w-[52px] flex justify-center">
                              <button
                                onClick={() => toggleNotification(group.id, ii, 'push')}
                                className={`w-[18px] h-[18px] rounded-[5px] border-[1.5px] flex items-center justify-center transition-all ${
                                  item.push
                                    ? 'bg-[#7FFF00] border-[#7FFF00]'
                                    : 'bg-transparent border-white/[0.18]'
                                }`}
                              >
                                {item.push && (
                                  <Check size={12} strokeWidth={2} className="text-[#050705]" />
                                )}
                              </button>
                            </div>
                          </div>
                        ))}

                        <button
                          onClick={() => turnOffAllInGroup(group.id)}
                          className="w-full mt-1 py-3 rounded-[10px] bg-white/[0.07] border border-white/[0.12] text-[12px] font-medium tracking-[0.08em] uppercase text-white/52 transition-all hover:bg-white/[0.06] hover:text-white/88"
                        >
                          Turn off all
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Time Picker Dropdown */}
      {showTimePicker && (
        <div
          style={{
            position: 'absolute',
            left: `${showTimePicker.x}px`,
            top: `${showTimePicker.y}px`,
            zIndex: 300,
            scrollbarWidth: 'none'
          }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#0f130f] border border-white/[0.12] rounded-[10px] p-1 w-[120px] max-h-[220px] overflow-y-auto shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
        >
          {TIME_OPTIONS.filter(time => !availability[showTimePicker.day].includes(time)).map(time => (
            <button
              key={time}
              onClick={() => addTimeSlot(showTimePicker.day, time)}
              className="w-full px-3 py-2 text-[12px] font-light text-white/65 rounded-[7px] transition-all hover:bg-[#7FFF00]/[0.08] hover:text-white/90 text-left"
            >
              {time}
            </button>
          ))}
        </div>
      )}

      {/* Save Bar */}
      <div className={`fixed bottom-0 left-0 right-0 h-16 bg-black/95 backdrop-blur-xl border-t border-white/[0.07] flex items-center justify-end px-12 gap-[10px] z-50 transition-transform ${
        isDirty ? 'translate-y-0' : 'translate-y-full'
      }`}>
        <div className="text-[12px] font-light text-white/[0.25] mr-auto">
          Unsaved changes
        </div>
        <button
          onClick={discardChanges}
          className="px-[18px] py-[10px] rounded-[10px] bg-transparent border border-white/[0.12] text-[12px] font-medium tracking-[0.08em] uppercase text-white/52 transition-all hover:bg-white/[0.07] hover:text-white/88"
        >
          Discard
        </button>
        <button
          onClick={saveChanges}
          disabled={saving}
          className="px-6 py-[10px] rounded-[10px] bg-white/10 border border-white/20 text-[12px] font-semibold tracking-[0.08em] uppercase text-white/88 transition-all hover:bg-white/[0.16] hover:border-white/30 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  );
}
