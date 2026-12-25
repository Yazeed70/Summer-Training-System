import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { authService } from '../../api/authService';
import { useAuthStore } from '../../store/useAuthStore';
import { formatApiError } from '../../utils/errorUtils';
import { AuthHeading } from '../../layouts/AuthLayout';
import { Button, Input, Notice } from '../../components/ui';

// Messages are locale keys, so they follow the language while the form is open.
const loginSchema = z.object({
  username: z.string().min(1, 'auth.errUsername'),
  password: z.string().min(1, 'auth.errPassword'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setToken = useAuthStore((state) => state.setToken);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginFormValues) => {
    setFailure('');
    try {
      setLoading(true);
      const res = await authService.login({ username: values.username, password: values.password });
      if (res?.token) {
        setToken(res.token);
        navigate('/');
      }
    } catch (err) {
      const { errorCode, message } = formatApiError(err);
      // The server answers a wrong password with "user not found".
      const wrong = errorCode === 'USER_NOT_FOUND' || errorCode === 'INVALID_CREDENTIALS';
      setFailure(wrong ? t('auth.wrongCredentials') : message);
    } finally {
      setLoading(false);
    }
  };

  const text = (key?: string) => (key ? t(key) : undefined);

  return (
    <>
      <AuthHeading title={t('auth.signIn')} lead={t('auth.signInLead')} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 grid max-w-md gap-5">
        {failure && (
          <div role="alert">
            <Notice tone="stop">{failure}</Notice>
          </div>
        )}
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
          autoComplete="current-password"
          error={text(errors.password?.message)}
          {...register('password')}
        />
        <Button type="submit" size="lg" isLoading={loading} className="mt-1 w-full">
          {t('common.login')}
        </Button>
      </form>

      <p className="mt-7 max-w-md text-ink-soft">
        {t('auth.newHere')}{' '}
        <Link to="/register" className="font-medium text-ink underline decoration-field underline-offset-4 hover:decoration-ink">
          {t('auth.createAccount')}
        </Link>
      </p>
    </>
  );
};
