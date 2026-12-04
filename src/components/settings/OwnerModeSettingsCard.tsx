import React, { useState, useEffect } from 'react';
import { Settings, CheckCircle2, AlertCircle, Wrench, Code2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAppMode } from '../../context/AppModeContext';

export const OwnerModeSettingsCard: React.FC = () => {
  const { settings, isLoading, updateSettings } = useAppMode();

  const [devMode, setDevMode] = useState(settings.development_mode);
  const [maintMode, setMaintMode] = useState(settings.maintenance_mode);
  const [message, setMessage] = useState(settings.announcement_message);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setDevMode(settings.development_mode);
    setMaintMode(settings.maintenance_mode);
    setMessage(settings.announcement_message || '');
  }, [settings.development_mode, settings.maintenance_mode, settings.announcement_message]);

  const hasChanges =
    devMode !== settings.development_mode ||
    maintMode !== settings.maintenance_mode ||
    message.trim() !== (settings.announcement_message || '').trim();

  const currentStatusLabel = settings.maintenance_mode
    ? 'Maintenance Mode'
    : settings.development_mode
    ? 'Development Mode'
    : 'Normal Operation';

  const currentStatusVariant = settings.maintenance_mode
    ? 'solid'
    : settings.development_mode
    ? 'outline'
    : 'subtle';

  const formattedUpdatedAt = settings.updated_at
    ? new Date(settings.updated_at).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'Not updated yet';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      await updateSettings({
        development_mode: devMode,
        maintenance_mode: maintMode,
        announcement_message: message.trim(),
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setSaveError(err?.message || 'Failed to save application mode settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="border-[#E5E5E5]">
      <form onSubmit={handleSave} className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E5E5]">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#111111] text-[#FFFFFF] flex items-center justify-center shrink-0">
              <Settings size={17} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111111]">
                Application Mode Settings
              </h2>
              <p className="text-xs text-[#737373] mt-0.5">
                Control professor visibility while you update or maintain Gopi&apos;s Home.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-mono uppercase text-[#737373]">Status:</span>
            <Badge variant={currentStatusVariant} size="sm">
              {currentStatusLabel}
            </Badge>
          </div>
        </div>

        {/* Mode Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Development Mode Toggle */}
          <div className="p-4 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Code2 size={15} className="text-[#111111]" />
                <span className="text-sm font-semibold text-[#111111]">
                  Development Mode
                </span>
              </div>
              <p className="text-xs text-[#525252] leading-relaxed">
                Blocks professor login and active professor sessions while you update or test the app.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={devMode}
              aria-label="Toggle Development Mode"
              onClick={() => {
                setDevMode((prev) => !prev);
                setSaveSuccess(false);
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-[#111111] focus:ring-offset-2 ${
                devMode ? 'bg-[#111111]' : 'bg-[#D4D4D4]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#FFFFFF] shadow transition-transform ${
                  devMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Maintenance Mode Toggle */}
          <div className="p-4 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Wrench size={15} className="text-[#111111]" />
                <span className="text-sm font-semibold text-[#111111]">
                  Maintenance Mode
                </span>
              </div>
              <p className="text-xs text-[#525252] leading-relaxed">
                Displays a maintenance screen to professors and hides workspace content. Owner access stays active.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={maintMode}
              aria-label="Toggle Maintenance Mode"
              onClick={() => {
                setMaintMode((prev) => !prev);
                setSaveSuccess(false);
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-[#111111] focus:ring-offset-2 ${
                maintMode ? 'bg-[#111111]' : 'bg-[#D4D4D4]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#FFFFFF] shadow transition-transform ${
                  maintMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Announcement / Maintenance Message */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="app-mode-announcement"
              className="text-xs font-semibold text-[#111111]"
            >
              Optional Announcement / Maintenance Message
            </label>
            <span className="text-[11px] font-mono text-[#737373]">
              {message.length}/500
            </span>
          </div>
          <textarea
            id="app-mode-announcement"
            rows={2}
            maxLength={500}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setSaveSuccess(false);
            }}
            placeholder="e.g., Updating Phase 6 project evidence and lab screenshots. Back shortly."
            className="w-full rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] px-3 py-2 text-sm text-[#111111] placeholder:text-[#A3A3A3] focus:border-[#111111] focus:outline-none"
          />
        </div>

        {saveError && (
          <div className="p-3 rounded-lg border border-[#111111] bg-[#F5F5F5] text-xs text-[#111111] flex items-center gap-2">
            <AlertCircle size={14} className="shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        {saveSuccess && (
          <div className="p-3 rounded-lg border border-[#111111] bg-[#FAFAFA] text-xs text-[#111111] flex items-center gap-2">
            <CheckCircle2 size={14} className="shrink-0" />
            <span>Mode settings saved and applied.</span>
          </div>
        )}

        {/* Footer: Timestamp & Save Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E5E5E5]">
          <div className="text-[11px] font-mono text-[#737373]">
            Last updated: {formattedUpdatedAt}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isSaving || isLoading || !hasChanges}
          >
            {isSaving ? 'Saving...' : 'Save Mode Settings'}
          </Button>
        </div>
      </form>
    </Card>
  );
};
