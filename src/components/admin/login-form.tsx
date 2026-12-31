"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BeeMascot } from "@/components/public/bee-mascot";
import { authClient } from "@/lib/auth-client";

export function LoginForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [navigating, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const pending = submitting || navigating;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitting(true);
    setError(null);
    try {
      const result = await authClient.signIn.email({
        email: String(data.get("email")),
        password: String(data.get("password")),
      });
      if (result.error) {
        setError("Invalid email or password");
        return;
      }
      startTransition(() => {
        router.replace("/admin");
        router.refresh();
      });
    } catch {
      setError("Could not sign in. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-md shadow-lg [--card-spacing:--spacing(7)]">
      <CardHeader className="justify-items-center gap-2 text-center">
        <BeeMascot className="mb-1 size-14" />
        <CardTitle className="text-2xl font-semibold">
          <h1>Bumble Nook Admin</h1>
        </CardTitle>
        <CardDescription className="text-base">Sign in to manage books and categories.</CardDescription>
      </CardHeader>
      <CardContent>
        <form method="post" onSubmit={onSubmit} className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="username" required className="h-11 text-base" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" autoComplete="current-password" required className="h-11 text-base" />
          </div>
          <p role="alert" className="text-sm text-destructive empty:hidden">
            {error}
          </p>
          <Button type="submit" size="lg" className="h-11 text-base" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
