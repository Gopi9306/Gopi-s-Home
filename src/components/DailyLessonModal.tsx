import React from 'react';
import { DayExploreWorkspace } from './lesson/DayExploreWorkspace';

interface DailyLessonModalProps {
  dayIdOrNumber: number;
  onClose: () => void;
  onNavigateDay: (dayNumber: number) => void;
  onStatusUpdated?: () => void;
  currentGlobalDayNumber?: number;
}

export const DailyLessonModal: React.FC<DailyLessonModalProps> = ({
  dayIdOrNumber,
  onClose,
  onNavigateDay,
  onStatusUpdated,
  currentGlobalDayNumber = 1,
}) => {
  return (
    <DayExploreWorkspace
      dayIdOrNumber={dayIdOrNumber}
      onClose={onClose}
      onNavigateDay={onNavigateDay}
      onStatusUpdated={onStatusUpdated}
      currentGlobalDayNumber={currentGlobalDayNumber}
      layoutMode="modal"
    />
  );
};
