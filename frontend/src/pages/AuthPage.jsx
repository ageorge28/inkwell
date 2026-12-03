import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, errorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function Field({ label, name, type = 'text', form, setForm, errors }) {
  return (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        type={type}
        value={form[name]}
        onChange={e => setForm({ ...form, [name]: e.target.value })}
      />
      {errors[name] && (
        <p className="text-sm text-destructive">{errors[name][0]}</p>
      )}
    </div>
  );
}

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore(s => s.setAuth);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const mutation = useMutation({
    mutationFn: payload =>
      api.post(isLogin ? '/login' : '/register', payload).then(r => r.data),
    onSuccess: data => {
      setAuth(data.token, data.user);
      toast.success(isLogin ? 'Welcome Back!' : 'Account created!');
      navigate(location.state?.from ?? '/');
    },
    onError: error => {
      setErrors(error.response?.data?.errors ?? {});
      toast.error(errorMessage(error));
    },
  });

  const submit = e => {
    e.preventDefault();
    setErrors({});
    mutation.mutate(
      isLogin ? { email: form.email, password: form.password } : form,
    );
  };

  const shared = { form, setForm, errors };

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle>
          {isLogin ? 'Log in to Inkwell' : 'Create your account'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          {!isLogin && <Field label="Name" name="name" {...shared} />}
          {!isLogin && <Field label="Username" name="username" {...shared} />}
          <Field label="Email" name="email" type="email" {...shared} />
          <Field label="Password" name="password" type="password" {...shared} />
          {!isLogin && (
            <Field
              label="Confirm Password"
              name="password_confirmation"
              type="password"
              {...shared}
            />
          )}
          <Button
            type="submit"
            className="w-full"
            disabled={mutation.isPending}
          >
            {mutation.isPending
              ? 'Please wait ...'
              : isLogin
                ? 'Log In'
                : 'Sign Up'}
          </Button>
        </form>
        <p className="mt-4 text-sm text-muted-foreground">
          {isLogin ? 'New here?' : 'Already a member?'}
          <Link className="underline" to={isLogin ? '/register' : '/login'}>
            {isLogin ? 'Create an account' : 'Log in'}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
