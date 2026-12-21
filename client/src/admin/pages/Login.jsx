import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useSeo } from '../../hooks/useSeo';
import { errorMessage } from '../../services/api';
import { Alert } from '../../components/States';
import { LogoMark } from '../../components/Logo';

export default function Login() {
  useSeo({ pageKey: 'admin', title: 'Admin Login | Devi Darshan Taxi Service', description: 'Admin login', noindex: true });
  const { admin, checking, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  if (!checking && admin) return <Navigate to="/admin" replace />;
  const onSubmit = async ({ email, password }) => {
    setError('');
    try {
      await login(email, password);
      navigate(location.state?.from && location.state.from.startsWith('/admin') ? location.state.from : '/admin', { replace: true });
    } catch (e) { setError(errorMessage(e)); }
  };
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-forest-900 px-4 py-10">
      <div className="absolute inset-0 bg-[url('/images/hero-himachal.jpg')] bg-cover bg-center opacity-25" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-b from-forest-900/80 via-forest-900/70 to-forest-900/90" aria-hidden="true" />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative z-10 w-full max-w-md rounded-xl border border-sand-dark/60 bg-cream-50 p-8 shadow-2xl" aria-label="Admin login">
        <div className="flex items-center justify-between">
          <LogoMark className="h-12 w-12" />
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline">
            <ArrowLeft size={15} aria-hidden="true" /> Back to website
          </Link>
        </div>
        <h1 className="mt-5 text-3xl font-semibold text-forest-900">Admin sign in</h1>
        <p className="mt-1 text-sm text-charcoal-soft">Devi Darshan Taxi Service &middot; Management Portal</p>
        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" type="email" autoComplete="username" placeholder="admin@devidarshantaxi.com" className={`field ${errors.email ? 'field-error' : ''}`} {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
            {errors.email && <p className="error-text" role="alert">{errors.email.message}</p>}
          </div>
          <div>
            <label htmlFor="password" className="label">Password</label>
            <div className="relative">
              <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" className={`field pr-10 ${errors.password ? 'field-error' : ''}`} {...register('password', { required: 'Password is required' })} />
              <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-charcoal-soft hover:text-forest-800">
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
            {errors.password && <p className="error-text" role="alert">{errors.password.message}</p>}
          </div>
          {error && <Alert>{error}</Alert>}
          <button type="submit" className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Lock size={18} />} Sign in</button>
        </div>
      </form>
    </div>
  );
}
