import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { DayExploreWorkspace } from '../components/lesson/DayExploreWorkspace';

export const DayExplorePage: React.FC = () => {
  const { dayNumber } = useParams<{ dayNumber: string }>();
  const navigate = useNavigate();

  const parsedDay = Number(dayNumber);
  const validDayNumber = !isNaN(parsedDay) && parsedDay >= 1 && parsedDay <= 72 ? parsedDay : 1;

  return (
    <div className="py-1 sm:py-2">
      <DayExploreWorkspace
        dayIdOrNumber={validDayNumber}
        onClose={() => navigate('/learning-path')}
        onNavigateDay={(targetDay) => {
          if (targetDay >= 1 && targetDay <= 72) {
            navigate(`/learning-path/day/${targetDay}/explore`);
          }
        }}
        currentGlobalDayNumber={1}
        layoutMode="page"
      />
    </div>
  );
};
