import { useCallback } from 'react';
import { getExportData, replaceAllData, mergeData, clearAllData } from '../utils/storage';
import { downloadExport, parseImportFile } from '../utils/exportImport';
import { useScans } from './useScans';

export function useExportImport() {
  const { refresh } = useScans();

  const exportData = useCallback(() => {
    const data = getExportData();
    downloadExport(data);
  }, []);

  const importData = useCallback(
    async (file: File, mode: 'replace' | 'merge') => {
      const data = await parseImportFile(file);
      if (mode === 'replace') {
        replaceAllData(data);
      } else {
        mergeData(data);
      }
      refresh();
    },
    [refresh],
  );

  const clearData = useCallback(() => {
    clearAllData();
    refresh();
  }, [refresh]);

  return { exportData, importData, clearData };
}
