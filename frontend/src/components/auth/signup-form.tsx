'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '@careslot/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField, fieldA11y } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { useRegister } from '@/hooks/use-session';
import { applyServerErrors } from '@/lib/form-errors';
import { nextPathFromUrl } from '@/lib/utils';
import { PasswordInput } from './password-input';

const PASSWORD_HINT = 'At least 8 characters, with a letter and a number.';

export function SignupForm() {
  const router = useRouter();
  const signup = useRegister();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await signup.mutateAsync(values);
      router.replace(nextPathFromUrl());
    } catch (err) {
      setFormError(applyServerErrors(err, setError, ['fullName', 'email', 'password', 'phone']));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {formError && <Alert>{formError}</Alert>}

      <FormField id="fullName" label="Full name" error={errors.fullName?.message}>
        <Input
          {...fieldA11y('fullName', errors.fullName?.message)}
          {...register('fullName')}
          autoComplete="name"
          placeholder="Sara Ahmed"
        />
      </FormField>

      <FormField id="email" label="Email" error={errors.email?.message}>
        <Input
          {...fieldA11y('email', errors.email?.message)}
          {...register('email')}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
        />
      </FormField>

      <FormField id="phone" label="Phone (optional)" error={errors.phone?.message}>
        <Input
          {...fieldA11y('phone', errors.phone?.message)}
          {...register('phone')}
          type="tel"
          autoComplete="tel"
          placeholder="+92 300 1234567"
        />
      </FormField>

      <FormField
        id="password"
        label="Password"
        error={errors.password?.message}
        hint={PASSWORD_HINT}
      >
        <PasswordInput
          {...fieldA11y('password', errors.password?.message, PASSWORD_HINT)}
          {...register('password')}
          autoComplete="new-password"
        />
      </FormField>

      <Button type="submit" className="w-full" size="lg" loading={signup.isPending}>
        {signup.isPending ? 'Creating account…' : 'Create account'}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
