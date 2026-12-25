import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { authService } from '../../api/authService';
import { useAuthStore } from '../../store/useAuthStore';
import { getErrorMessage } from '../../utils/errorUtils';
import { AuthHeading } from '../../layouts/AuthLayout';
import { Button, Input, Notice } from '../../components/ui';

const registerSchema = z
  .object({
    name: z.string().min(2, 'auth.errNameShort'),
    username: z.string().min(3, 'auth.errUsernameShort'),
    password: z.string().min(6, 'auth.errPasswordShort'),
    confirmPassword: z.string().min(1, 'auth.errConfirm'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.errMismatch',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setToken = useAuthStore((state) => state.setToken);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: RegisterFormValues) => {
    setFailure('');
    try {
      setLoading(true);
      const res = await authService.register({
        name: values.name,
        username: values.username,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      if (res?.token) {
        setToken(res.token);
        navigate('/');
      }
    } catch (err) {
      setFailure(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const text = (key?: string) => (key ? t(key) : undefined);

  return (
    <>
      <AuthHeading title={t('auth.createAccount')} lead={t('auth.createLead')} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 grid max-w-md gap-5">
        {failure && (
          <div role="alert">
            <Notice tone="stop">{failure}</Notice>
          </div>
        )}
        <Input
          label={t('auth.fullName')}
          hint={t('auth.fullNameHint')}
          autoComplete="name"
          dir="auto"
          error={text(errors.name?.message)}
          {...register('name')}
        />
        <Input
          label={t('auth.username')}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          dir="auto"
          error={text(errors.username?.message)}
          {...register('username')}
        />
        <Input
          label={t('auth.password')}
          type="password"
          hint={t('auth.passwordHint')}
          autoComplete="new-password"
          error={text(errors.password?.message)}
          {...register('password')}
        />
        <Input
          label={t('auth.confirmPassword')}
          type="password"
          autoComplete="new-password"
          error={text(errors.confirmPassword?.message)}
          {...register('confirmPassword')}
        />
        <Button type="submit" size="lg" isLoading={loading} className="mt-1 w-full">
          {t('auth.createAccount')}
        </Button>
      </form>

      <p className="mt-7 max-w-md text-ink-soft">
        {t('auth.haveAccount')}{' '}
        <Link to="/login" className="font-medium text-ink underline decoration-field underline-offset-4 hover:decoration-ink">
          {t('common.login')}
        </Link>
      </p>
    </>
  );
};
