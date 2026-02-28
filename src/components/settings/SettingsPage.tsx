import { useRef, useState } from 'react';
import { useExportImport } from '../../hooks/useExportImport';
import { useScans } from '../../hooks/useScans';
import { useApiKey } from '../../hooks/useApiKey';
import { useSettings } from '../../hooks/useSettings';

export default function SettingsPage() {
  const { exportData, importData, clearData } = useExportImport();
  const { scans } = useScans();
  const { hasKey, maskedKey, setKey, clearKey, testKey } = useApiKey();
  const { settings, updateSettings } = useSettings();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('merge');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [testingKey, setTestingKey] = useState(false);

  const showMessage = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importData(file, importMode);
      showMessage(`Data ${importMode === 'replace' ? 'replaced' : 'merged'} successfully!`, 'success');
    } catch (err) {
      showMessage(err instanceof Error ? err.message : 'Import failed', 'error');
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleClear = () => {
    clearData();
    setShowClearConfirm(false);
    showMessage('All data cleared', 'success');
  };

  return (
    <div className="py-6">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Settings</h1>

      {message && (
        <div
          className={`rounded-lg px-4 py-2.5 text-sm mb-4 ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="space-y-6">
        {/* AI Configuration */}
        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-1">AI Configuration</h2>
          <p className="text-sm text-gray-500 mb-3">
            Enter your Anthropic API key to enable AI-powered scan analysis.
          </p>

          {hasKey ? (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-block rounded-md bg-green-50 border border-green-200 px-2.5 py-1 text-xs text-green-700 font-medium">
                  Connected
                </span>
                <span className="text-xs text-gray-400 font-mono">{maskedKey}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    setTestingKey(true);
                    const ok = await testKey();
                    showMessage(ok ? 'API key is valid!' : 'API key test failed. Check your key.', ok ? 'success' : 'error');
                    setTestingKey(false);
                  }}
                  disabled={testingKey}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium
                    text-gray-700 active:bg-gray-50 transition-colors disabled:opacity-40"
                >
                  {testingKey ? 'Testing...' : 'Test Connection'}
                </button>
                <button
                  onClick={() => {
                    clearKey();
                    showMessage('API key removed', 'success');
                  }}
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium
                    text-red-600 active:bg-red-50 transition-colors"
                >
                  Remove Key
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="sk-ant-..."
                className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-mono
                  placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-1
                  focus:ring-primary/30"
              />
              <button
                onClick={() => {
                  if (apiKeyInput.trim()) {
                    setKey(apiKeyInput.trim());
                    setApiKeyInput('');
                    showMessage('API key saved!', 'success');
                  }
                }}
                disabled={!apiKeyInput.trim()}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white
                  active:bg-primary-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Save
              </button>
            </div>
          )}
          <p className="text-xs text-gray-400 mt-2">
            Your key is stored locally and never sent anywhere except to Anthropic's API.
          </p>
        </section>

        {/* Scan Frequency & Reminders */}
        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-1">Reminders</h2>
          <p className="text-sm text-gray-500 mb-3">
            Get nudged when it's time for a new scan.
          </p>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700">Reminders enabled</label>
              <button
                onClick={() => updateSettings({ remindersEnabled: !settings.remindersEnabled })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.remindersEnabled ? 'bg-primary' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                    settings.remindersEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div>
              <label className="text-sm text-gray-700 block mb-1">
                Scan every <strong>{settings.scanIntervalDays}</strong> days
              </label>
              <input
                type="range"
                min={7}
                max={90}
                step={7}
                value={settings.scanIntervalDays}
                onChange={(e) => updateSettings({ scanIntervalDays: parseInt(e.target.value) })}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-0.5">
                <span>7d</span>
                <span>30d</span>
                <span>60d</span>
                <span>90d</span>
              </div>
            </div>
          </div>
        </section>

        {/* Export */}
        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-1">Export Data</h2>
          <p className="text-sm text-gray-500 mb-3">
            Download all {scans.length} scan{scans.length !== 1 ? 's' : ''} as a JSON file.
          </p>
          <button
            onClick={exportData}
            disabled={scans.length === 0}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white
              active:bg-primary-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Download Export
          </button>
        </section>

        {/* Import */}
        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-1">Import Data</h2>
          <p className="text-sm text-gray-500 mb-3">
            Restore data from a previously exported JSON file.
          </p>

          <div className="flex rounded-lg bg-gray-100 p-1 mb-3">
            <button
              onClick={() => setImportMode('merge')}
              className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                importMode === 'merge' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              Merge
            </button>
            <button
              onClick={() => setImportMode('replace')}
              className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
                importMode === 'replace' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              Replace
            </button>
          </div>
          <p className="text-xs text-gray-400 mb-3">
            {importMode === 'merge'
              ? 'Adds new scans without removing existing data.'
              : 'Replaces all existing data with the imported file.'}
          </p>

          <label className="inline-block rounded-lg border border-gray-300 px-4 py-2 text-sm
            font-medium text-gray-700 cursor-pointer active:bg-gray-50 transition-colors">
            Choose File
            <input
              ref={fileRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </section>

        {/* Clear */}
        <section className="rounded-xl border border-red-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-1">Clear All Data</h2>
          <p className="text-sm text-gray-500 mb-3">
            Permanently delete all scans. This cannot be undone.
          </p>

          {showClearConfirm ? (
            <div className="flex gap-2">
              <button
                onClick={handleClear}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white
                  active:bg-red-700 transition-colors"
              >
                Confirm Delete
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium
                  text-gray-700 active:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowClearConfirm(true)}
              disabled={scans.length === 0}
              className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium
                text-red-600 active:bg-red-50 transition-colors
                disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Clear Data
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
