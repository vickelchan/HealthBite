
import React from 'react';
import { HealthStatus } from '../types';

interface HealthBadgeProps {
  status: HealthStatus;
}

export const HealthBadge: React.FC<HealthBadgeProps> = ({ status }) => {
  const styles = {
    [HealthStatus.EAT]: 'bg-green-100 text-green-700 border-green-200',
    [HealthStatus.MODERATION]: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    [HealthStatus.AVOID]: 'bg-red-100 text-red-700 border-red-200',
  };

  const labels = {
    [HealthStatus.EAT]: '建議食用',
    [HealthStatus.MODERATION]: '適量食用',
    [HealthStatus.AVOID]: '應避免',
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status]}`}>
      {labels[status]}
    </span>
  );
};
