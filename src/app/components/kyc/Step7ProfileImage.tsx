import { useState, useRef } from 'react';
import type { StepProps } from './kycData';
import { supabase } from '../../../lib/supabase';
import { Avatar, Button, Icon, readImage, toast } from '../../ds';
import { Image02Icon, UserAccountIcon } from '../../../assets/system-icons';
import { Em, Step } from './kycKit';

/** Step 7. The photo, or the place for it, and one button. */
export function Step7ProfileImage({ data, updateData, userId, preview = false }: StepProps & { userId?: string; preview?: boolean }) {
  // `data.profileImage` is the public URL that will be persisted to
  // `users.avatar_url` in handleFinish. We keep `localPreview` for the
  // instant-feedback render between file-pick and Storage upload completing.
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const face = localPreview ?? data.profileImage ?? null;

  // #78.2 — upload picked image to the `avatars` Supabase Storage bucket
  // (public-read + owner-write via RLS). We mirror SettingsPage.handleAvatarFile
  // so the bucket layout is identical and a returning user editing in Settings
  // overwrites the same object.
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    /* Cleared, so picking the same picture twice still counts. */
    input.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast('That file isn’t a picture we can open.', { type: 'error' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('That picture is over 5 MB. Try a smaller one.', { type: 'error' });
      return;
    }
    /* The prototype has no account to upload to: the picture stays in this tab. */
    if (preview) {
      const image = await readImage(file);
      if (image) updateData({ profileImage: image.src });
      else toast('That file isn’t a picture we can open.', { type: 'error' });
      return;
    }
    if (!userId) {
      toast('Sign in to add a photo.', { type: 'error' });
      return;
    }

    // Instant preview from local FileReader while the upload runs.
    const reader = new FileReader();
    reader.onloadend = () => setLocalPreview(reader.result as string);
    reader.readAsDataURL(file);

    setUploading(true);
    try {
      const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
      const path = `${userId}/avatar.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' });
      if (uploadError) throw uploadError;
      const { data: pub } = supabase.storage.from('avatars').getPublicUrl(path);
      // Cache-buster so the new image renders immediately even though the URL
      // is stable across overwrites.
      const url = `${pub.publicUrl}?v=${Date.now()}`;
      updateData({ profileImage: url });
      setLocalPreview(null);
    } catch (err) {
      toast('Your photo didn’t upload.', { type: 'error', description: err instanceof Error ? err.message : undefined });
      setLocalPreview(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Step heading={<>Add a profile <Em>image.</Em></>} body="Your matches see it every week. You can add it later.">
      <div className="flex w-full flex-col items-center gap-[24px] rounded-[8px] border border-[var(--border-neutral-default)] px-[20px] py-[48px]">
        {face ? (
          <Avatar src={face} person="You" size="xxxl" />
        ) : (
          <span className="grid size-[88px] place-items-center rounded-full bg-[var(--surface-primary-subtle)] text-[var(--icons-neutral-default)]">
            <Icon as={UserAccountIcon} size={32} />
          </span>
        )}
        <Button tone="subtle" glyph={Image02Icon} disabled={uploading} onClick={() => fileInputRef.current?.click()}>
          {uploading ? 'UPLOADING...' : face ? 'CHANGE IMAGE' : 'UPLOAD IMAGE'}
        </Button>
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} hidden />
      </div>
    </Step>
  );
}
