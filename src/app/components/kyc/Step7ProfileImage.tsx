import { useState } from 'react';
import type { StepProps } from './kycData';
import { supabase } from '../../../lib/supabase';
import { Avatar, Dropzone, Icon, readImage, redErrorToast, } from '../../ds';
import { UserAccountIcon } from '../../../assets/system-icons';
import { Em, Step } from './kycKit';

/** Step 7. The photo, or the place for it, in a box you can drop one on. */
export function Step7ProfileImage({ data, updateData, userId, preview = false }: StepProps & { userId?: string; preview?: boolean }) {
  // `data.profileImage` is the public URL that will be persisted to
  // `users.avatar_url` in handleFinish. We keep `localPreview` for the
  // instant-feedback render between file-pick and Storage upload completing.
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const face = localPreview ?? data.profileImage ?? null;

  // #78.2 — upload picked image to the `avatars` Supabase Storage bucket
  // (public-read + owner-write via RLS). We mirror SettingsPage.handleAvatarFile
  // so the bucket layout is identical and a returning user editing in Settings
  // overwrites the same object.
  const handleFile = async (file: File) => {
    /* The prototype has no account to upload to: the picture stays in this tab. */
    if (preview) {
      const image = await readImage(file);
      if (image) updateData({ profileImage: image.src });
      else redErrorToast('That file isn’t a picture we can open.');
      return;
    }
    if (!userId) {
      redErrorToast('Sign in to add a photo.');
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
      redErrorToast('Your photo didn’t upload.', { description: err instanceof Error ? err.message : undefined });
      setLocalPreview(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Step heading={<>Add a profile <Em>image.</Em></>} body="Your matches see it every week. You can add it later.">
      <Dropzone
        accept={['image/png', 'image/jpeg']}
        maxMb={5}
        busy={uploading}
        action={face ? 'CHANGE IMAGE' : 'UPLOAD IMAGE'}
        onFile={handleFile}
        media={
          face ? (
            <Avatar src={face} person="You" size="xxxl" />
          ) : (
            <span className="grid size-[88px] place-items-center rounded-full bg-[var(--surface-primary-subtle)] text-[var(--icons-neutral-default)]">
              <Icon as={UserAccountIcon} size={32} />
            </span>
          )
        }
      />
    </Step>
  );
}
