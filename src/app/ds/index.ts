/**
 * THE RELETHE DESIGN SYSTEM, AS CODE.
 *
 * One module per Figma component, named as Figma names it, with the node id in
 * the file's own doc comment. A screen imports from here and never
 * re-implements a component inline — the round of mismatches that produced this
 * folder came from exactly that: components inferred from a frame's geometry
 * and re-typed at each call site.
 *
 * THE RULES THIS FOLDER KEEPS
 *
 *   1. Read the node. Every number, token and glyph comes from
 *      `get_design_context` on a named node, never from a screenshot and never
 *      from a frame's bounding boxes. Geometry does not carry which token a
 *      fill is, or which of three `chat` glyphs a control uses.
 *   2. Never draw a glyph. Icons come from `src/assets/system-icons`, generated
 *      out of Figma by `scripts/import-figma-icons.mjs`. The two exceptions are
 *      a circle and a hairline, which have no drawing in them.
 *   3. Figma strokes are INSIDE the shape. A specified box paints its stroke as
 *      an inset box-shadow; a CSS border would push a 32-tall Button to 35.
 *   4. Figma's variant axes are the props, minus the ones the browser already
 *      owns. `Status=hover` is a CSS state, not an argument.
 *
 * WHAT IS NOT HERE YET
 *
 *   Badge Icon `Shape=star` — no surviving frame places one. The circle is
 *   exact in CSS; the star waits until a screen asks for it.
 *
 * WHERE IT IS USED
 *
 *   `../screens/AppShell.tsx` is the app: FEED / MATCHES / ROOMS.
 */

export * from './EmptyState';
export * from './SuggestedProfile';
export * from './type';
export { TipAt, TipLines, Tooltip } from './Tooltip';
export {
  AppGoContext, BarredContext, BlockContext, DisavowContext, FollowContext, PersonLinkContext, PersonPeekContext, ReplyContext, useBarred, useFollowing, useMessage, usePersonLink, ViewerHandleContext, type AppPlace, type PersonPeekData, type PersonRef,
} from './personLink';
export { PersonGlance, PersonPeek } from './PersonPeek';
export { DisavowDialog, RetractDialog } from './Disavow';
export { VerdictDialog } from './VerdictDialog';
export { PostMenu, type PostOutcome } from './PostMenu';
export { DropdownButton, ModeDropdown } from './Dropdown';
export { PassCard } from './PassCard';
export { SalonPass } from './SalonPass';
export { PoolBar } from './PoolBar';
export { useCopied } from './useCopied';
export { ComposerRow, DateTile, NowTile, RoomMark, SeatField, StretchRow } from './Rooms';
export { EditAvatarButton } from './EditAvatarButton';
export { UserMeta } from './UserMeta';
export { HoverCard, PeekCounts } from './HoverCard';
export { CheckTag, CopyTag, PostTagRow, TagPicker } from './CheckTag';
export { POST_TAGS, type PostTag } from './postTags';
export { OverviewPanel, PanelCount, type OverviewRow } from './Overview';
export { PanelDropdown, type PanelRow } from './PanelDropdown';
export { SeeAllModal } from './SeeAll';
export { BrokenRing, DotField, Progress } from './Loaders';
export { OptionsMenu } from './OptionsMenu';
export { ShareMenu } from './ShareMenu';
export { copyText } from './copyText';
export { useDismiss } from './useDismiss';
export { compactCount } from './count';
export { SubCard } from './SubCard';
export { FloatPanel, HelpPopover, PeoplePicker, RoomPicker } from './FloatPanel';
export { DateField, PickField, TimeField } from './DateTime';
export { KarmaHero } from './KarmaHero';
export { KarmaSky } from './KarmaSky';
export { KarmaMark, KarmaScore, KarmaToken, type KarmaShape, type KarmaTone } from './KarmaMark';
export { Tilt } from './Tilt';
export { BREATHE_BUTTON, BREATHE_GLYPH, BREATHE_SURFACE } from './breathe';

export { Icon, type Glyph } from './Icon';
export { HOVER_GLYPH, HOVER_PRESS, RippleLabel } from './Hover';
export { GlassButton, GlassPill, GlassTag, MediaViewer, VideoPlayer, type MediaGlyphName } from './Media';

export { AvatarDotContext, type AvatarDot } from './avatarDot';
export { Avatar, AvatarStack, AVATAR_SIZE, type AvatarSize } from './Avatar';
export { BadgeButton } from './BadgeButton';
export { BadgeIcon } from './BadgeIcon';
export { Button, ButtonPair, ButtonText, ButtonTextCap } from './Button';
export { ConfirmDialog } from './ConfirmDialog';
export { DiscardDialog } from './DiscardDialog';
export { useLeave, type Leave } from './useLeave';
export { ToastCard, type ToastType } from './ToastCard';
export {
  blueUpdateToast, clearToast, greenSuccessToast, greyUpdateToast, karmaToast, orangeDoneToast, redErrorToast, yellowMatchToast, type ToastOptions,
} from './toast';
export { readImage, type PickedImage } from './readImage';
export { Dropzone } from './Dropzone';
export { FollowButton } from './Follow';
export { CHAT_GAP, RUN, chatRun, type Said } from './chatRuns';
export { Bubble, ChatChoice, ChatComposer, MessageField, MessageMeta } from './Chat';
export { Check } from './Check';
export { CountNob } from './CountNob';
export { Chip } from './Chip';
export { BannerAnnouncement, BannerFyi, BannerInfo, type BannerPart } from './Banner';
export { BannerBadge, CompactIcon, CompactItem } from './Compact';
export { GreetingCard } from './GreetingCard';
export { EnterButton } from './EnterButton';
export { FieldNormal, FieldButtoned, type FieldStatus } from './Field';
export { Hint, InfoText } from './Hint';
export { Input, TextInput, TextField } from './Input';
export { Label, LabelNote } from './Label';
export { ComposePost, ComposeReply, Modal } from './Modal';
export { ChoiceTile } from './ChoiceTile';
export { BirthdayMeta, GenderMeta, LocationMeta, MetaRow, type GenderType } from './Meta';
export { Divider, NavItem, SectionLabel, Sidebar, TextIconNav, ItemButtonText } from './NavItem';
export { Nob } from './Nob';
export {
  FollowRow, IllustratedCard, InviteCard, Panel, PanelInfoCard, PeopleCard,
  SearchBar, type PersonRow,
} from './Panel';
export {
  InterestTags, PageBar, PersonCard, type PersonRecord,
} from './PersonCard';
export { Placeholder, type PlaceholderSize } from './Placeholder';
/** NAV DROPDOWN is the Profile Menu: the top bar's (and the phone tab
 *  bar's) dropdown. Every other menu is a `PanelDropdown`. */
export { ProfileMenu, ProfileMenu as NavDropdown, type ProfileMenuItem } from './ProfileMenu';
export {
  CaughtUp, Post, PostMedia, Reply, RoomBar, UserHeader,
  type ActionType, type PostExtras, type PostMediaSpec, type PostRecord,
} from './Post';
export { VerifiedBadge } from './VerifiedBadge';
export { QuestionItem, Questionnaire, TextIconMenu } from './Questionnaire';
export {
  EmailFields, FieldAction, FieldBadgeButton, FieldCancel, FieldChip, FieldGroup, FieldLead, ModalForm, RecipientsDropdown, PillButton, RadioSelection, SaveButton, SettingRow,
  SettingsBanner, SettingsBar, SettingsBlock, SettingsField, SettingsList,
  TagSelection,
} from './Settings';
export {
  ChartKey, Collapse, DisclosureRow, InsightCard, InsightPanel, InsightStar, KarmaRow, KpiRow, MeterRow, MetricRow,
  PillBar, Podium, RankBadge, RankRows, ReadBack, Section, Spark, StatTile, StatTiles, TickMeter, TrendBadge,
  type BarPart, type KeyItem, type KpiSpec, type MetricSpec, type RankedPerson,
} from './Stat';
export {
  ChartHead, DayGrid, Gauge, RangeRows, Rhythm, Sieve, Stream, TraitGrid, TraitTile,
  type DayCell, type DayState, type GaugeRun, type RangeRow, type RhythmWeek, type SieveStage, type StreamSeries,
} from './Charts';
export { BLEED } from './bleed';
export { isEmail } from './email';
export { useHoverTip } from './useHoverTip';
export * from './mobile-design';
export { SocialRow } from './SocialRow';
export { DownloadButton } from './DownloadButton';
export { SwitchButton, SwitchToggle } from './Switch';
export { ThemeSwitch, type Theme } from './ThemeSwitch';
export { NumberSymbol, Symbols } from './Symbols';
export { NavButtonText, TabBar, ToggleButton, type NavButtonColor } from './TabBar';
export { BadgeText, Tag } from './Tag';

