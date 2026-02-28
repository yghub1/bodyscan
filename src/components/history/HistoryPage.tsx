import { useState } from 'react';
import { useScans } from '../../hooks/useScans';
import ScanTimeline from './ScanTimeline';
import SystemHistoryView from './SystemHistoryView';
import TrendDashboard from '../trends/TrendDashboard';

type View = 'all' | 'by-system' | 'trends';

export default function HistoryPage() {
  const { scans } = useScans();
  const [view, setView] = useState<View>('all');

  return (
    <div className="py-6">
      <h1 className="text-xl font-bold text-gray-900 mb-4">History</h1>

      <div className="flex rounded-lg bg-gray-100 p-1 mb-4">
        <button
          onClick={() => setView('all')}
          className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
            view === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
          }`}
        >
          All Scans
        </button>
        <button
          onClick={() => setView('by-system')}
          className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
            view === 'by-system' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
          }`}
        >
          By System
        </button>
        <button
          onClick={() => setView('trends')}
          className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
            view === 'trends' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
          }`}
        >
          Trends
        </button>
      </div>

      {view === 'all' ? (
        <ScanTimeline scans={scans} />
      ) : view === 'by-system' ? (
        <SystemHistoryView scans={scans} />
      ) : (
        <TrendDashboard />
      )}
    </div>
  );
}
