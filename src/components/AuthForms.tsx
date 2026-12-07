"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ArrowRight, CircleAlert, LoaderCircle } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { authClient } from "@/lib/auth-client";
import {
  CAMPUS_DOMAIN,
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/PasswordInput";

function FormAlert({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="blur-in flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      {message}
    </div>
  );
}

function SubmitLabel({ busy, idle, active }: { busy: boolean; idle: string; active: string }) {
  return busy ? (
    <>
      <LoaderCircle className="animate-spin" aria-hidden />
      {active}
    </>
  ) : (
    <>
      {idle}
      <ArrowRight aria-hidden />
    </>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const { register, handleSubmit, formState } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });
  const e = formState.errors;

  async function onSubmit({ name, studentId, email, password }: RegisterInput) {
    setError(undefined);
    const { data: res, error } = await authClient.signUp.email({
      name,
      studentId,
      email,
      password,
    });
    if (error) return setError(error.message ?? "Could not register");
    if (res?.token) {
      // verification skipped (dev): already signed in
      router.push("/");
      return router.refresh();
    }
    router.push(`/verify-email?email=${encodeURIComponent(email)}`);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="blur-in">
        <CardTitle>
          <h1 className="text-2xl">Create account</h1>
        </CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!e.name}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                autoComplete="name"
                placeholder="Your full name"
                aria-invalid={!!e.name}
                {...register("name")}
              />
              <FieldError>{e.name?.message}</FieldError>
            </Field>
            <Field data-invalid={!!e.studentId}>
              <FieldLabel htmlFor="studentId">Student ID</FieldLabel>
              <Input
                id="studentId"
                inputMode="numeric"
                placeholder="230041252"
                aria-invalid={!!e.studentId}
                {...register("studentId")}
              />
              <FieldError>{e.studentId?.message}</FieldError>
            </Field>
            <Field data-invalid={!!e.email}>
              <FieldLabel htmlFor="email">University email</FieldLabel>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder={`you@${CAMPUS_DOMAIN}`}
                aria-invalid={!!e.email}
                {...register("email")}
              />
              <FieldError>{e.email?.message}</FieldError>
            </Field>
            <div className="grid grid-cols-2 items-start gap-3">
              <Field data-invalid={!!e.password}>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <PasswordInput
                  id="password"
                  autoComplete="new-password"
                  aria-invalid={!!e.password}
                  {...register("password")}
                />
                <FieldDescription>At least 8 characters.</FieldDescription>
                <FieldError>{e.password?.message}</FieldError>
              </Field>
              <Field data-invalid={!!e.confirmPassword}>
                <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
                <PasswordInput
                  id="confirmPassword"
                  autoComplete="new-password"
                  aria-invalid={!!e.confirmPassword}
                  aria-describedby={e.confirmPassword ? "confirmPassword-error" : undefined}
                  {...register("confirmPassword")}
                />
                <FieldError id="confirmPassword-error">{e.confirmPassword?.message}</FieldError>
              </Field>
            </div>
            <FormAlert message={error} />
          </FieldGroup>
        </CardContent>
        <CardFooter className="blur-in mt-4 flex-col gap-3 [--delay:150ms]">
          <Button className="w-full" disabled={formState.isSubmitting}>
            <SubmitLabel busy={formState.isSubmitting} idle="Create account" active="Creating…" />
          </Button>
          <p className="text-sm text-muted-foreground">
            Have an account?{" "}
            <Link className="underline" href="/login">
              Log in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const { register, handleSubmit, formState } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });
  const e = formState.errors;

  async function onSubmit(data: LoginInput) {
    setError(undefined);
    const { error } = await authClient.signIn.email({
      email: data.identifier,
      password: data.password,
    });
    if (error) {
      // a fresh link was sent (sendOnSignIn). Match the code: INVALID_ORIGIN is also a 403.
      if (error.code === "EMAIL_NOT_VERIFIED")
        return router.push(
          data.identifier.includes("@")
            ? `/verify-email?email=${encodeURIComponent(data.identifier)}`
            : "/verify-email",
        );
      return setError(error.message ?? "Could not log in");
    }
    router.push("/");
    router.refresh();
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="blur-in">
        <CardTitle>
          <h1 className="text-2xl">Welcome back</h1>
        </CardTitle>
        <CardDescription>Log in to report items and follow their status.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!e.identifier}>
              <FieldLabel htmlFor="identifier">Email, username or student ID</FieldLabel>
              <Input
                id="identifier"
                placeholder={`you@${CAMPUS_DOMAIN} or student ID`}
                autoComplete="username"
                autoCapitalize="none"
                aria-invalid={!!e.identifier}
                {...register("identifier")}
              />
              <FieldError>{e.identifier?.message}</FieldError>
            </Field>
            <Field data-invalid={!!e.password}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <PasswordInput
                id="password"
                autoComplete="current-password"
                aria-invalid={!!e.password}
                {...register("password")}
              />
              <FieldError>{e.password?.message}</FieldError>
            </Field>
            <FormAlert message={error} />
          </FieldGroup>
        </CardContent>
        <CardFooter className="blur-in mt-4 flex-col gap-3 [--delay:150ms]">
          <Button className="w-full" disabled={formState.isSubmitting}>
            <SubmitLabel busy={formState.isSubmitting} idle="Log in" active="Logging in…" />
          </Button>
          <p className="text-sm text-muted-foreground">
            New here?{" "}
            <Link className="underline" href="/register">
              Create an account
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export function SignOutButton({ className }: { className?: string } = {}) {
  const router = useRouter();
  return (
    <Button
      variant="outline"
      className={className}
      onClick={async () => {
        await authClient.signOut();
        router.push("/login");
        router.refresh();
      }}
    >
      Sign out
    </Button>
  );
}
