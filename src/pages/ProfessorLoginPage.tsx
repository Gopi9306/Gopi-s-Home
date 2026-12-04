import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { GraduationCap, KeyRound, ArrowRight, AlertCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

export const ProfessorLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, user, isLoading, isDeveloperMode, refreshDeveloperMode } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    refreshDeveloperMode();
  }, [refreshDeveloperMode]);

  // Hidden keyboard shortcut: Ctrl+Shift+O or Alt+O navigates to /owner
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.shiftKey && (e.key === 'O' || e.key === 'o')) || (e.altKey && (e.key === 'o' || e.key === 'O'))) {
        e.preventDefault();
        navigate('/owner');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  // If already authenticated as professor and Developer Mode is OFF, redirect directly to professor dashboard
  if (!isLoading && isAuthenticated && user?.role === 'professor' && !isDeveloperMode) {
    return <Navigate to="/professor/dashboard" replace />;
  }

  // If already authenticated as owner, redirect to owner dashboard
  if (!isLoading && isAuthenticated && user?.role === 'owner') {
    return <Navigate to="/owner/dashboard" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDeveloperMode) {
      setError('Website Under Development – Professor login is temporarily unavailable. Please try again later.');
      return;
    }
    if (!password.trim()) {
      setError('Password is required.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    const result = await login('professor', password);

    setIsSubmitting(false);

    if (result.success) {
      navigate('/professor/dashboard', { replace: true });
    } else {
      setError(result.error || 'Incorrect password. Access denied.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col justify-between">
      {/* Visual Identity Strip */}
      <div className="w-full bg-[#111111] text-[#FFFFFF] py-2 px-6 flex items-center justify-between text-xs font-mono">
        <span
          onClick={() => navigate('/owner')}
          title="My Login (Click or Ctrl+Shift+O)"
          className="font-semibold tracking-tight cursor-pointer hover:opacity-80 transition-opacity select-none"
        >
          Gopi's Home
        </span>
        <span className="text-[#8E8E8E]">Academic Oversight Portal</span>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Card className="border-[#111111] shadow-xs p-6 sm:p-8">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-[6px] bg-[#111111] text-[#FFFFFF] flex items-center justify-center">
                <GraduationCap size={22} />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-[#111111]">
                  G2R2 Sign In
                </h1>
                <p className="text-xs text-[#737373]">
                  Academic Evaluation Gateway
                </p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 p-3 bg-[#F5F5F5] border border-[#111111] rounded-[6px] text-xs text-[#111111] flex items-start gap-2"
              >
                <AlertCircle size={15} className="mt-0.5 shrink-0 text-[#111111]" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {/* Password input only, Login button */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Input
                  type="password"
                  label="Password"
                  placeholder="Enter professor password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  leftIcon={<KeyRound size={15} />}
                  autoFocus
                  disabled={isSubmitting}
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full font-semibold"
                icon={<ArrowRight size={15} />}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Authenticating...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-[#E5E5E5] flex items-center justify-between text-[11px] font-mono text-[#737373]">
              <span>Role: Academic Mentor</span>
              <span>Encrypted Session</span>
            </div>
          </Card>

          {isDeveloperMode && (
            <div
              role="status"
              aria-live="polite"
              className="mt-3 p-3 rounded-[6px] border border-[#E5E5E5] bg-[#FAFAFA] text-xs text-[#111111] text-center leading-relaxed"
            >
              Website Under Development – Professor login is temporarily unavailable. Please try again later.
            </div>
          )}
        </div>
      </div>

      <footer className="py-4 text-center text-xs text-[#737373] border-t border-[#E5E5E5] font-mono">
        Gopi's Home — Personal Cloud Engineering Workspace
      </footer>
    </div>
  );
};
