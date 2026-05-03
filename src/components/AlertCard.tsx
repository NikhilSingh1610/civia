import React, { useState } from 'react';
import { reportService, type Report } from '../utils/aws';
import { formatTimestamp } from '../utils/formatting';
import { CompactImageViewer } from './ImageViewer';
import { useUser } from '../contexts/UserContext';
import { UrgencyBadge, StatusBadge, VoteBadge } from './ui/Badge';
import { Button } from './ui/Button';
import { Icon } from './ui/Icon';

interface AlertCardProps {
  alert: Report;
  onStatusChange?: (alertId: string, newStatus: Report['status']) => void;
}

export const AlertCard: React.FC<AlertCardProps> = ({ alert, onStatusChange }) => {
  const { user } = useUser();
  const [voteLoading, setVoteLoading] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 md:p-6 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-3 md:mb-4 space-y-2 sm:space-y-0">
        <div className="flex items-center space-x-2 min-w-0 flex-wrap">
          <h3 className="text-base md:text-lg font-semibold text-gray-800 truncate">{alert.type}</h3>
          <UrgencyBadge urgency={alert.urgency} size="xs" />
          <VoteBadge votes={alert.votes || 0} size="xs" />
        </div>
        <StatusBadge status={alert.status} size="xs" className="self-start sm:self-auto" />
      </div>

      {/* Description */}
      <p className="text-gray-600 mb-3 md:mb-4 text-sm md:text-base leading-relaxed line-clamp-3">{alert.description}</p>

      {/* Location */}
      {alert.location && (
        <div className="flex items-center text-xs md:text-sm text-gray-500 mb-2 md:mb-3">
          <Icon name="location" size="sm" className="mr-1" />
          <span className="truncate">{alert.location}</span>
        </div>
      )}

      {/* Images */}
      {alert.images && alert.images.length > 0 && (
        <div className="mb-2 md:mb-3">
          <CompactImageViewer images={alert.images} altText={`${alert.type} evidence`} />
        </div>
      )}

      {/* Timestamp */}
      <div className="flex items-center text-xs md:text-sm text-gray-500 mb-3 md:mb-4">
        <Icon name="clock" size="sm" className="mr-1" />
        {formatTimestamp(alert.timestamp)}
      </div>

      {/* Actions */}
      {alert.status !== 'resolved' && alert.id && (
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
          {/* Only show admin actions (Start Working / Mark Resolved) to admins */}
          {user?.role === 'admin' && onStatusChange && alert.status === 'open' && (
            <Button
              variant="warning"
              size="sm"
              onClick={() => onStatusChange(alert.id!, 'in-progress')}
            >
              Start Working
            </Button>
          )}
          {user?.role === 'admin' && onStatusChange && alert.status === 'in-progress' && (
            <Button
              variant="success"
              size="sm"
              onClick={() => onStatusChange(alert.id!, 'resolved')}
            >
              Mark Resolved
            </Button>
          )}
          {/* Non-admin users can vote on reports they did NOT create */}
          {user?.role !== 'admin' && user?.id !== alert.userId && (
            <Button
              variant="primary"
              size="sm"
              loading={voteLoading}
              loadingText="Voting..."
              onClick={async () => {
                try {
                  setVoteLoading(true);
                  const res = await reportService.voteOnReport(alert.id!, user!.id);
                  if (res.alreadyVoted) {
                    window.alert('You have already voted for this report.');
                  }
                } catch (e) {
                  console.error('Vote failed', e);
                  window.alert('Vote failed. Try again.');
                } finally {
                  setVoteLoading(false);
                }
              }}
            >
              Vote
            </Button>
          )}
          <Button variant="secondary" size="sm">
            View Details
          </Button>
        </div>
      )}
    </div>
  );
};
