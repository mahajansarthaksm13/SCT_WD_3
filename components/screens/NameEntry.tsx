'use client';

import { useState } from 'react';
import { Magnetic } from '@/components/ui/magnetic';

interface Field {
  label: string;
  placeholder: string;
  defaultValue?: string;
}

interface Props {
  heading: string;
  hint?: string;
  /** One field for a solo run, two for a local match. Nothing else shows. */
  fields: Field[];
  submitLabel?: string;
  onSubmit: (values: string[]) => void;
  onBack?: () => void;
}

export function NameEntry({
  heading,
  hint,
  fields,
  submitLabel = 'Continue',
  onSubmit,
  onBack,
}: Props) {
  const [values, setValues] = useState(() => fields.map((f) => f.defaultValue ?? ''));
  const trimmed = values.map((v) => v.trim());
  const complete = trimmed.every(Boolean);

  const setAt = (i: number, v: string) =>
    setValues((prev) => prev.map((old, j) => (j === i ? v : old)));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (complete) onSubmit(trimmed);
      }}
      className="relative w-full max-w-sm rounded-3xl skeu-raised p-6"
    >
      <h2 className="font-display text-[2.05rem]">{heading}</h2>
      {hint && <p className="mt-1 text-[0.95rem] text-muted">{hint}</p>}

      <div className="mt-4 flex flex-col gap-3">
        {fields.map((f, i) => (
          <label key={f.label} className="block">
            {/* The heading already names a lone field; a label would only
                repeat it. With two, each one has to be told apart. */}
            {fields.length > 1 && (
              <span className="font-ui mb-1 block text-[0.83rem] font-semibold tracking-[0.1em] text-muted uppercase">
                {f.label}
              </span>
            )}
            <input
              autoFocus={i === 0}
              value={values[i]}
              onChange={(e) => setAt(i, e.target.value)}
              maxLength={20}
              placeholder={f.placeholder}
              aria-label={f.label}
              className="skeu-inset w-full rounded-xl px-4 py-3 text-text placeholder:text-muted/60"
            />
          </label>
        ))}
      </div>

      <div className="mt-5 flex gap-2">
        {onBack && (
          <Magnetic>
            <button
              type="button"
              onClick={onBack}
              className="flow-btn skeu-btn font-ui rounded-xl px-5 py-3 text-[0.95rem] font-semibold tracking-[0.12em] text-text uppercase"
            >
              Back
            </button>
          </Magnetic>
        )}
        <Magnetic className="flex-1">
          <button
            type="submit"
            disabled={!complete}
            className="flow-btn flow-btn-invert skeu-btn-accent font-ui w-full rounded-xl px-5 py-3 text-[0.95rem] font-bold tracking-[0.12em] text-on-accent uppercase"
          >
            {submitLabel}
          </button>
        </Magnetic>
      </div>
    </form>
  );
}
