import { useState, useEffect, useRef } from 'react';
import { reportService, type Report } from '../utils/aws';

interface UseReportsOptions {
  status?: Report['status'];
  urgency?: Report['urgency'];
  limit?: number;
  realtime?: boolean;
}

export const useReports = (options: UseReportsOptions = { realtime: true }) => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        setError(null);

        if (options.realtime) {
          // Set up real-time listener
          const unsubscribe = reportService.subscribeToReports(
            (newReports) => {
              setReports(newReports);
              setLoading(false);
            },
            {
              status: options.status,
              urgency: options.urgency,
              limit: options.limit,
            }
          );

          unsubscribeRef.current = unsubscribe;
        } else {
          // One-time fetch
          const fetchedReports = await reportService.getReports();
          let filteredReports = fetchedReports;

          if (options.status) {
            filteredReports = filteredReports.filter(r => r.status === options.status);
          }
          if (options.urgency) {
            filteredReports = filteredReports.filter(r => r.urgency === options.urgency);
          }
          if (options.limit) {
            filteredReports = filteredReports.slice(0, options.limit);
          }

          setReports(filteredReports);
          setLoading(false);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch reports');
        setLoading(false);
      }
    };

    fetchReports();

    // Cleanup function
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [options.status, options.urgency, options.limit, options.realtime]);

  const updateReportStatus = async (reportId: string, status: Report['status']) => {
    try {
      await reportService.updateReportStatus(reportId, status);
      // The real-time listener will automatically update the state
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update report');
      throw err;
    }
  };

  return {
    reports,
    loading,
    error,
    updateReportStatus,
    refetch: () => {
      if (!options.realtime) {
        setLoading(true);
        // Re-run the effect by updating a dependency
      }
    }
  };
};

export const useReport = (reportId: string | null, realtime = true) => {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!reportId) {
      setReport(null);
      setLoading(false);
      return;
    }

    if (realtime) {
      setLoading(true);
      const unsubscribe = reportService.subscribeToReport(reportId, (newReport) => {
        setReport(newReport);
        setLoading(false);
        if (!newReport) {
          setError('Report not found');
        } else {
          setError(null);
        }
      });

      unsubscribeRef.current = unsubscribe;
    }

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [reportId, realtime]);

  return {
    report,
    loading,
    error
  };
};

// Hook for real-time statistics
export const useReportStats = () => {
  const { reports, loading, error } = useReports({ realtime: true });

  const stats = {
    total: reports.length,
    open: reports.filter(r => r.status === 'open').length,
    inProgress: reports.filter(r => r.status === 'in-progress').length,
    resolved: reports.filter(r => r.status === 'resolved').length,
    high: reports.filter(r => r.urgency === 'high').length,
    medium: reports.filter(r => r.urgency === 'medium').length,
    low: reports.filter(r => r.urgency === 'low').length,
  };

  return {
    stats,
    loading,
    error
  };
};
