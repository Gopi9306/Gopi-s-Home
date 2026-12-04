import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SignOutButtonProps {
  variant?: 'sidebar' | 'mobile';
  onBeforeOpen?: () => void;
}

export const SignOutButton: React.FC<SignOutButtonProps> = ({
  variant = 'sidebar',
  onBeforeOpen,
}) => {
  const { user, logout } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleConfirm = async () => {
    setIsSigningOut(true);
    const role = user?.role;
    await logout();
    window.location.href = role === 'owner' ? '/owner' : '/';
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          onBeforeOpen?.();
          setConfirmOpen(true);
        }}
        className={
          variant === 'mobile'
            ? 'w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-[6px] bg-[#1A1A1A] hover:bg-[#262626] text-xs font-medium text-[#FFFFFF] border border-[#2B2B2B] transition-colors cursor-pointer'
            : 'w-full flex items-center justify-center gap-2 py-2 px-3 rounded-[4px] bg-[#1A1A1A] hover:bg-[#262626] text-xs font-medium text-[#D4D4D4] hover:text-[#FFFFFF] border border-[#2B2B2B] transition-colors cursor-pointer'
        }
      >
        <LogOut size={variant === 'mobile' ? 14 : 13} />
        <span>Sign Out</span>
      </button>

      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="signout-confirm-title"
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] text-[#111111] p-6 shadow-lg">
            <h2 id="signout-confirm-title" className="text-base font-bold text-[#111111]">
              Sign Out
            </h2>
            <p className="text-sm text-[#525252] mt-1.5 mb-5">
              Are you sure you want to sign out?
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isSigningOut}
                onClick={() => setConfirmOpen(false)}
                className="h-9 px-4 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] text-xs font-medium text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSigningOut}
                onClick={handleConfirm}
                className="h-9 px-4 rounded-lg bg-[#111111] text-xs font-medium text-[#FFFFFF] hover:bg-[#262626] transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSigningOut ? 'Signing out...' : 'Sign Out'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
