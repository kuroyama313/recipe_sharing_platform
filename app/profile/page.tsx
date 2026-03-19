"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { PageSection } from "@/components/layout/page-section";
import { ContentCard } from "@/components/layout/content-card";

const profileSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  email: z.string().email("Enter a valid email"),
  bio: z.string().optional(),
});

type ProfileValues = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    newPassword: z
      .string()
      .min(6, "Password must be at least 6 characters long"),
    confirmPassword: z.string().min(6),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

type PasswordValues = z.infer<typeof passwordSchema>;

export default function ProfileSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors: profileErrors, isSubmitting: isSavingProfile },
    reset,
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors, isSubmitting: isSavingPassword },
    reset: resetPasswordForm,
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
  });

  useEffect(() => {
    const loadProfile = async () => {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login?redirectTo=/profile");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, email, bio")
        .eq("id", user.id)
        .maybeSingle();

      if (!error && data) {
        reset({
          fullName: data.full_name ?? "",
          email: data.email ?? user.email ?? "",
          bio: data.bio ?? "",
        });
      }

      setLoading(false);
    };

    void loadProfile();
  }, [reset, router]);

  const onSaveProfile = async (values: ProfileValues) => {
    setProfileMessage(null);
    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login?redirectTo=/profile");
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: values.fullName,
        email: values.email,
        bio: values.bio ?? null,
      })
      .eq("id", user.id);

    if (error) {
      setProfileMessage(error.message);
      return;
    }

    setProfileMessage("Profile updated.");
  };

  const onChangePassword = async (values: PasswordValues) => {
    setPasswordMessage(null);
    setPasswordError(null);
    const supabase = createSupabaseBrowserClient();

    const { error } = await supabase.auth.updateUser({
      password: values.newPassword,
    });

    if (error) {
      setPasswordError(error.message);
      return;
    }

    setPasswordMessage("Password updated.");
    resetPasswordForm();
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-sm text-muted-foreground">
        Loading profile...
      </div>
    );
  }

  return (
    <PageSection variant="narrow">
      <div className="space-y-1 text-center sm:text-left">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
          Profile settings
        </h1>
        <p className="text-sm text-slate-700">
          Update your full name, email, bio, and change your password.
        </p>
      </div>

      <div className="space-y-6">
        <ContentCard padding="default" className="space-y-4">
          <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-4">
            <h2 className="text-sm font-semibold tracking-tight text-slate-950">
              Profile
            </h2>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-800">
                Full name
              </label>
              <input
                type="text"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
                {...register("fullName")}
              />
              {profileErrors.fullName ? (
                <p className="text-xs text-red-500">
                  {profileErrors.fullName.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-800">
                Email
              </label>
              <input
                type="email"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
                {...register("email")}
              />
              {profileErrors.email ? (
                <p className="text-xs text-red-500">
                  {profileErrors.email.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-800">
                Bio
              </label>
              <textarea
                rows={3}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
                {...register("bio")}
              />
            </div>
            <button
              type="submit"
              disabled={isSavingProfile}
              className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60"
            >
              {isSavingProfile ? "Saving..." : "Save changes"}
            </button>
            {profileMessage ? (
              <p className="text-xs text-slate-700">{profileMessage}</p>
            ) : null}
          </form>
        </ContentCard>

        <ContentCard padding="default" className="space-y-4">
          <form onSubmit={handlePasswordSubmit(onChangePassword)} className="space-y-4">
            <h2 className="text-sm font-semibold tracking-tight text-slate-950">
              Change password
            </h2>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-800">
                New password
              </label>
              <input
                type="password"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
                {...registerPassword("newPassword")}
              />
              {passwordErrors.newPassword ? (
                <p className="text-xs text-red-500">
                  {passwordErrors.newPassword.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-800">
                Confirm new password
              </label>
              <input
                type="password"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
                {...registerPassword("confirmPassword")}
              />
              {passwordErrors.confirmPassword ? (
                <p className="text-xs text-red-500">
                  {passwordErrors.confirmPassword.message}
                </p>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={isSavingPassword}
              className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60"
            >
              {isSavingPassword ? "Updating..." : "Update password"}
            </button>
            {passwordError ? (
              <p className="text-xs text-red-500">{passwordError}</p>
            ) : null}
            {passwordMessage ? (
              <p className="text-xs text-slate-700">{passwordMessage}</p>
            ) : null}
          </form>
        </ContentCard>
      </div>
    </PageSection>
  );
}


