interface GenerateButtonProps {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  label?: string;
}

export default function GenerateButton({
  onClick,
  disabled = false,
  loading = false,
  label = 'Generate with AI',
}: GenerateButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="w-full rounded-xl border-2 border-primary/20 bg-primary/5 py-3 text-center
        text-sm font-semibold text-primary active:bg-primary/10 transition-colors
        disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-3.5 h-3.5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          Analyzing...
        </span>
      ) : (
        label
      )}
    </button>
  );
}
