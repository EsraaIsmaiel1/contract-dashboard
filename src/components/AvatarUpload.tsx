'use client';

import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { queryKeys } from '@/lib/queries/query-keys';

/** Redraws the photo at up to 512px. The new file carries no EXIF data, such as the location. */
async function redraw(file: File) {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 512 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.9));
  if (!blob) throw new Error('Could not read that image');
  return new File([blob], 'avatar', { type: blob.type });
}

async function send(file: File | null) {
  const form = new FormData();
  if (file) form.set('file', await redraw(file));
  const res = await fetch('/api/profile/avatar', {
    method: file ? 'POST' : 'DELETE',
    body: file ? form : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { message?: string }).message ?? 'Upload failed');
}

export function AvatarUpload({
  avatarUrl,
  initials,
}: {
  avatarUrl: string | null;
  initials: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: send,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.users.me() });
      // The top bar reads the photo from the auth query.
      qc.invalidateQueries({ queryKey: queryKeys.auth.currentUser() });
    },
    onError: (err) => toast.error(err.message),
  });

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // so picking the same file again fires
    if (!file) return;
    save.mutate(file);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <Avatar className="size-20">
        <AvatarImage src={avatarUrl ?? undefined} alt="Your photo" className="object-cover" />
        <AvatarFallback className="bg-indigo-600 text-2xl font-semibold text-white">
          {initials}
        </AvatarFallback>
      </Avatar>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={pick}
        aria-label="Upload photo"
        className="hidden"
      />
      <div className="flex gap-2 text-xs">
        <button
          type="button"
          disabled={save.isPending}
          onClick={() => input.current?.click()}
          className="text-indigo-600 hover:underline"
        >
          {save.isPending ? 'Saving...' : 'Change photo'}
        </button>
        {avatarUrl && (
          <button
            type="button"
            disabled={save.isPending}
            onClick={() => save.mutate(null)}
            className="text-gray-500 hover:underline"
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
