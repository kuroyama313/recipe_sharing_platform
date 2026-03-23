"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const signupSchema = z
  .object({
    email: z.string().email(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6),
    fullName: z.string().min(1, "Full name is required"),
    userName: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "Username can only contain letters, numbers, and underscores",
      ),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

type SignupValues = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [authError, setAuthError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (values: SignupValues) => {
    setAuthError(null);
    setSuccessMessage(null);
    const supabase = createSupabaseBrowserClient();

    const { data: authData, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          full_name: values.fullName,
          user_name: values.userName,
        },
      },
    });

    if (error) {
      setAuthError(error.message);
      return;
    }

    if (authData.user) {
      await supabase
        .from("profiles")
        .update({ email: values.email })
        .eq("id", authData.user.id);
    }

    setSuccessMessage("Check your email to confirm your account.");
    router.push("/login");
  };

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-muted-foreground">
          Start sharing recipes with the community.
        </p>
      </div>

      {authError ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {authError}
        </p>
      ) : null}
      {successMessage ? (
        <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          {successMessage}
        </p>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-medium">Full name</label>
          <input
            type="text"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
            {...register("fullName")}
          />
          {errors.fullName ? (
            <p className="text-xs text-red-500">{errors.fullName.message}</p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium">Username</label>
          <input
            type="text"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
            {...register("userName")}
          />
          {errors.userName ? (
            <p className="text-xs text-red-500">{errors.userName.message}</p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium">Email</label>
          <input
            type="email"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs text-red-500">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium">Password</label>
          <input
            type="password"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
            {...register("password")}
          />
          {errors.password ? (
            <p className="text-xs text-red-500">{errors.password.message}</p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium">Confirm password</label>
          <input
            type="password"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus:ring-2 focus:ring-primary/40 focus:ring-offset-1"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p className="text-xs text-red-500">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Sign up"}
        </button>
      </form>

      <p className="text-xs text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium hover:text-foreground">
          Log in
        </Link>
        .
      </p>
    </div>
  );
}

