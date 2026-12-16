"use client";

import { useEffect, useMemo, useRef, useState, useActionState } from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ImageAdd02Icon } from "@hugeicons/core-free-icons";
import {
  changePasswordAction,
  updateProfileAction,
} from "@/lib/actions/profile";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";

export function ProfileModal({
  open,
  onOpenChange,
  name,
  email,
  imageUrl,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  email?: string | null;
  imageUrl?: string | null;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const passwordFormRef = useRef<HTMLFormElement>(null);
  const [displayName, setDisplayName] = useState(name);
  const [previewUrl, setPreviewUrl] = useState<string | null>(imageUrl ?? null);
  const [removeImage, setRemoveImage] = useState(false);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [state, action, pending] = useActionState(updateProfileAction, undefined);
  const [passwordState, passwordAction, passwordPending] = useActionState(
    changePasswordAction,
    undefined
  );

  useEffect(() => {
    if (!open) return;
    setDisplayName(name);
    setPreviewUrl(imageUrl ?? null);
    setRemoveImage(false);
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      setObjectUrl(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
    passwordFormRef.current?.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset only when opening
  }, [open, name, imageUrl]);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  useEffect(() => {
    if (state?.error) {
      toast.add({
        title: "Couldn’t update profile",
        description: state.error,
        type: "error",
      });
    }
    if (state?.success) {
      toast.add({
        title: "Profile updated",
        description: "Your name and photo were saved.",
        type: "success",
      });
      onOpenChange(false);
      router.refresh();
    }
  }, [state, onOpenChange, router]);

  useEffect(() => {
    if (passwordState?.error) {
      toast.add({
        title: "Couldn’t change password",
        description: passwordState.error,
        type: "error",
      });
    }
    if (passwordState?.success) {
      toast.add({
        title: "Password updated",
        description: "Use your new password the next time you sign in.",
        type: "success",
      });
      passwordFormRef.current?.reset();
    }
  }, [passwordState]);

  const shownImage = useMemo(() => {
    if (removeImage) return null;
    return previewUrl;
  }, [previewUrl, removeImage]);

  function onPickFile(file: File | undefined) {
    if (!file) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    const next = URL.createObjectURL(file);
    setObjectUrl(next);
    setPreviewUrl(next);
    setRemoveImage(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-y-auto overscroll-contain sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>
            Update how your name and photo appear in Abella Bayside, or change
            your password.
          </DialogDescription>
        </DialogHeader>

        <form action={action} className="space-y-5">
          <input type="hidden" name="removeImage" value={removeImage ? "1" : "0"} />

          <div className="flex flex-col items-center gap-3">
            <UserAvatar
              name={displayName || name}
              imageUrl={shownImage}
              size="lg"
              className="size-20 after:rounded-full"
              fallbackClassName="text-base"
            />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <HugeiconsIcon icon={ImageAdd02Icon} strokeWidth={2} />
                {shownImage ? "Change photo" : "Add photo"}
              </Button>
              {shownImage || imageUrl ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setRemoveImage(true);
                    setPreviewUrl(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                    if (objectUrl) {
                      URL.revokeObjectURL(objectUrl);
                      setObjectUrl(null);
                    }
                  }}
                >
                  Remove
                </Button>
              ) : null}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              name="image"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(event) => onPickFile(event.target.files?.[0])}
            />
            <p className="text-center text-xs text-muted-foreground">
              JPG, PNG, or WebP up to 2 MB.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-name">Display name</Label>
            <Input
              id="profile-name"
              name="name"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              required
              maxLength={80}
            />
          </div>

          {email ? (
            <div className="space-y-2">
              <Label htmlFor="profile-email">Email</Label>
              <Input id="profile-email" value={email} disabled />
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pending}
              className="bg-sky-950 text-sky-50 hover:bg-sky-900"
            >
              {pending ? "Saving…" : "Save profile"}
            </Button>
          </DialogFooter>
        </form>

        <div className="border-t border-sky-200/70 pt-5">
          <form
            ref={passwordFormRef}
            action={passwordAction}
            className="space-y-4"
          >
            <div>
              <p className="text-sm font-medium text-[#0c2d4e]">
                Change password
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                If an admin reset your login, enter that temporary password
                here, then choose a new one.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="current-password">Current password</Label>
              <Input
                id="current-password"
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                required
                minLength={6}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <Input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
              />
            </div>

            <Button
              type="submit"
              variant="outline"
              disabled={passwordPending}
              className="w-full border-sky-200/80"
            >
              {passwordPending ? "Updating…" : "Update password"}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
