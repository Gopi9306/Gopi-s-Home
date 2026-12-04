import React from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { OwnerModeSettingsCard } from '../components/settings/OwnerModeSettingsCard';

export const OwnerDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage Application Mode."
      />
      <OwnerModeSettingsCard />
    </div>
  );
};
