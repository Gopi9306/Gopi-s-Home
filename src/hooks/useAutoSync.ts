import { useEffect, useRef } from 'react';
import { supabase } from '../services/supabaseClient';

/**
 * Automatically synchronizes dashboard/view data via Supabase Realtime (when configured),
 * local mutation events, window focus/visibility changes, and lightweight background polling.
 */
export function useAutoSync(onSync: () => void, intervalMs = 15000): void {
  const onSyncRef = useRef(onSync);
  onSyncRef.current = onSync;

  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    const triggerDebouncedSync = () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
      debounceRef.current = window.setTimeout(() => {
        onSyncRef.current();
      }, 250);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        triggerDebouncedSync();
      }
    };

    window.addEventListener('focus', triggerDebouncedSync);
    window.addEventListener('gopis-home:data-updated', triggerDebouncedSync);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Lightweight background sync while tab is visible
    const pollId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        onSyncRef.current();
      }
    }, intervalMs);

    // Optional Supabase Realtime subscription when Supabase client is active
    let channel: ReturnType<NonNullable<typeof supabase>['channel']> | null = null;
    if (supabase) {
      try {
        channel = supabase
          .channel('gopis-home-auto-sync')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'learning_days' },
            triggerDebouncedSync
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'learning_weeks' },
            triggerDebouncedSync
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'lab_submissions' },
            triggerDebouncedSync
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'phase_projects' },
            triggerDebouncedSync
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'projects' },
            triggerDebouncedSync
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'skills' },
            triggerDebouncedSync
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'daily_tasks' },
            triggerDebouncedSync
          )
          .subscribe();
      } catch {
        // Fallback polling & event listeners remain active
      }
    }

    return () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
      window.removeEventListener('focus', triggerDebouncedSync);
      window.removeEventListener('gopis-home:data-updated', triggerDebouncedSync);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.clearInterval(pollId);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [intervalMs]);
}
