import { Link } from 'react-router-dom';

export default function ApiKeySetup() {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 text-center">
      <p className="text-sm text-gray-600 mb-2">
        AI features require an Anthropic API key.
      </p>
      <Link
        to="/settings"
        className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white
          active:bg-primary-dark transition-colors"
      >
        Set Up in Settings
      </Link>
    </div>
  );
}
