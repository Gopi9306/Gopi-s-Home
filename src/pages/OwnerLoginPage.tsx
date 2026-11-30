import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Shield, KeyRound, ArrowRight, AlertCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

export const OwnerLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, user, isLoading } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already authenticated as owner, redirect directly to owner dashboard
  if (!isLoading && isAuthenticated && user?.role === 'owner') {
    return <Navigate to="/owner/dashboard" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Password is required.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    const result = await login('owner', password);

    setIsSubmitting(false);

    if (result.success) {
      navigate('/owner/dashboard', { replace: true });
    } else {
      setError(result.error || 'Incorrect owner password. Access denied.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col justify-between">
      {/* Top stealth banner */}
      <div className="w-full bg-[#111111] text-[#FFFFFF] py-2 px-6 flex items-center justify-between text-xs font-mono">
        <span className="font-semibold tracking-tight">System Partition</span>
        <span className="text-[#8E8E8E]">Restricted Gateway</span>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Card className="border-[#111111] shadow-xs p-6 sm:p-8">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-[6px] bg-[#111111] text-[#FFFFFF] flex items-center justify-center">
                <Shield size={22} className="stroke-[2.2]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-[#111111]">
                    Owner Gateway
                  </h1>
                  <Badge variant="solid" size="sm">
                    RESTRICTED
                  </Badge>
                </div>
                <p className="text-xs font-mono text-[#737373]">
                  Endpoint: /owner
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
                  placeholder="Enter owner password"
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
                {isSubmitting ? 'Verifying Key...' : 'Unlock Console'}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-[#E5E5E5] flex items-center justify-between text-[11px] font-mono text-[#737373]">
              <span>Identity: Root Administrator</span>
              <span>Encrypted Session</span>
            </div>
          </Card>
        </div>
      </div>

      <footer className="py-4 text-center text-xs text-[#737373] border-t border-[#E5E5E5] font-mono">
        STRICTLY CONFIDENTIAL • OWNER ACCESS AUDITED
      </footer>
    </div>
  );
};
