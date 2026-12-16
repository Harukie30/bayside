"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useActionState,
} from "react";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ImageAdd02Icon,
  LockPasswordIcon,
} from "@hugeicons/core-free-icons";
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

  const handledProfileRef = useRef<typeof state>(undefined);
  const handledPasswordRef = useRef<typeof passwordState>(undefined);

  useEffect(() => {
    if (!state || handledProfileRef.current === state) return;
    handledProfileRef.current = state;

    if (state.error) {
      toast.add({
        title: "Couldn’t update profile",
        description: state.error,
        type: "error",
      });
    }
    if (state.success) {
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
    if (!passwordState || handledPasswordRef.current === passwordState) return;
    handledPasswordRef.current = passwordState;

    if (passwordState.error) {
      toast.add({
        title: "Couldn’t change password",
        description: passwordState.error,
        type: "error",
      });
    }
    if (passwordState.success) {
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
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border-sky-200/70 bg-[linear-gradient(180deg,#ffffff_0%,#f0f9ff_100%)] p-0 sm:max-w-md [&_[data-slot=dialog-close]]:text-sky-50 [&_[data-slot=dialog-close]]:hover:bg-white/12 [&_[data-slot=dialog-close]]:hover:text-white">
        <div className="relative shrink-0 overflow-hidden border-b border-sky-200/70 bg-[linear-gradient(155deg,#0b3b54_0%,#0c4a6e_48%,#115e75_100%)] px-5 pb-8 pt-5 text-sky-50 sm:px-6">
          <div className="pointer-events-none absolute -top-10 right-0 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.28),transparent_70%)]" />
          <div className="pointer-events-none absolute bottom-0 left-6 h-16 w-40 rounded-full bg-[radial-gradient(circle,rgba(45,212,191,0.16),transparent_70%)]" />

          <DialogHeader className="relative gap-2">
            <p className="text-[11px] tracking-[0.2em] text-sky-100/65 uppercase">
              Abella Bayside
            </p>
            <DialogTitle className="font-heading text-2xl text-white">
              Edit profile
            </DialogTitle>
            <DialogDescription className="text-sm text-sky-100/75">
              Photo, display name, and password for your account.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="relative z-10 -mt-8 flex min-h-0 flex-1 flex-col">
          <form action={action} className="flex min-h-0 flex-1 flex-col">
            <input
              type="hidden"
              name="removeImage"
              value={removeImage ? "1" : "0"}
            />

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-5 sm:px-6 sm:pb-6">
              <div className="flex flex-col items-center gap-3">
                <div className="rounded-full bg-white p-1 shadow-[0_12px_30px_-16px_rgba(11,59,84,0.55)] ring-1 ring-sky-200/70">
                  <UserAvatar
                    name={displayName || name}
                    imageUrl={shownImage}
                    size="lg"
                    className="size-20 after:rounded-full sm:size-24"
                    fallbackClassName="bg-sky-950/5 text-lg text-[#0b3b54]"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-2 border-sky-200/80 bg-white/90"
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
                      className="text-sky-950/60 hover:text-[#0c2d4e]"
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
                <p className="text-center text-xs text-sky-950/50">
                  JPG, PNG, or WebP up to 2 MB.
                </p>
              </div>

              <div className="space-y-4 rounded-2xl bg-sky-950/[0.03] p-4 ring-1 ring-sky-200/60">
                <div className="space-y-2">
                  <Label htmlFor="profile-name">Display name</Label>
                  <Input
                    id="profile-name"
                    name="name"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    required
                    maxLength={80}
                    className="border-sky-200/80 bg-white/90"
                  />
                </div>

                {email ? (
                  <div className="space-y-2">
                    <Label htmlFor="profile-email">Login email</Label>
                    <Input
                      id="profile-email"
                      value={email}
                      disabled
                      className="border-sky-200/80 bg-white/70"
                    />
                    <p className="text-[11px] text-sky-950/45">
                      Email is used for sign-in and can’t be changed here.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>

            <DialogFooter className="shrink-0 gap-2 border-t border-sky-200/60 bg-white/90 px-5 py-4 sm:justify-between sm:px-6">
              <Button
                type="button"
                variant="ghost"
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

          <div className="shrink-0 border-t border-sky-200/70 bg-[linear-gradient(180deg,#f8fcfd_0%,#ffffff_100%)] px-5 py-5 sm:px-6">
            <form
              ref={passwordFormRef}
              action={passwordAction}
              className="space-y-4"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-950/[0.05] text-[#0b3b54] ring-1 ring-sky-200/70">
                  <HugeiconsIcon
                    icon={LockPasswordIcon}
                    strokeWidth={2}
                    className="size-4"
                  />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#0c2d4e]">
                    Change password
                  </p>
                  <p className="mt-0.5 text-xs text-sky-950/55">
                    After an admin reset, use the temporary password here, then
                    choose a new one.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current password</Label>
                  <Input
                    id="current-password"
                    name="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    required
                    minLength={6}
                    className="border-sky-200/80 bg-white/90"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New password</Label>
                    <Input
                      id="new-password"
                      name="newPassword"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={6}
                      className="border-sky-200/80 bg-white/90"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm</Label>
                    <Input
                      id="confirm-password"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={6}
                      className="border-sky-200/80 bg-white/90"
                    />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                variant="outline"
                disabled={passwordPending}
                className="w-full border-sky-200/80 bg-white"
              >
                {passwordPending ? "Updating…" : "Update password"}
              </Button>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
