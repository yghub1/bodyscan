import { useCallback, useRef, useEffect } from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function ObservationField({ value, onChange, placeholder }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const resize = useCallback(() => {
    const el = ref.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    }
  }, []);

  useEffect(() => {
    resize();
  }, [value, resize]);

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onInput={resize}
      placeholder={placeholder ?? 'Record your observations...'}
      rows={2}
      className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm
        text-gray-800 placeholder:text-gray-400 focus:border-primary focus:outline-none
        focus:ring-1 focus:ring-primary/30 transition-colors"
    />
  );
}
