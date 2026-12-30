"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  type AuthActionState,
  signInAction,
  signUpAction,
} from "@/lib/auth/actions";

const initialState: AuthActionState = {};

type AuthFormProps = {
  mode: "signin" | "signup";
  nextPath?: string;
  submitLabel: string;
  showAccountLinks?: boolean;
};

export function AuthForm({
  mode,
  nextPath,
  submitLabel,
  showAccountLinks = true,
}: AuthFormProps) {
  const action = mode === "signup" ? signUpAction : signInAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
      {mode === "signup" ? (
        <div className="space-y-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input
            id="fullName"
            name="fullName"
            autoComplete="name"
            required
            minLength={2}
          />
        </div>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          required
          minLength={8}
        />
      </div>
      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      {state.success ? (
        <Alert>
          <AlertDescription>{state.success}</AlertDescription>
        </Alert>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Please wait..." : submitLabel}
      </Button>
      {showAccountLinks && mode === "signin" ? (
        <p className="text-center text-sm text-muted-foreground">
          New customer?{" "}
          <Link href="/shop/register" className="underline underline-offset-4">
            Create an account
          </Link>
        </p>
      ) : null}
      {showAccountLinks && mode === "signup" ? (
        <p className="text-center text-sm text-muted-foreground">
          Already registered?{" "}
          <Link href="/shop/login" className="underline underline-offset-4">
            Sign in
          </Link>
        </p>
      ) : null}
    </form>
  );
}
