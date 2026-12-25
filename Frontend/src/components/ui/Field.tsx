import React, { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, forwardRef, useId, useRef, useState } from 'react';
import { ChevronDown, Eye, EyeOff, Paperclip, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn';

interface FieldProps {
  label?: string;
  hint?: React.ReactNode;
  error?: string;
}

const control =
  'block w-full rounded-xl bg-canvas text-ink text-base ring-1 ring-inset ring-field transition-shadow duration-150 ' +
  'hover:ring-ink focus:outline-none focus-visible:outline-none focus:ring-[3px] focus:ring-focus ' +
  'disabled:cursor-not-allowed disabled:bg-haze disabled:text-ink-soft disabled:ring-rule ' +
  'aria-invalid:ring-stop aria-invalid:focus:ring-stop';

const Wrap: React.FC<FieldProps & { id: string; required?: boolean; className?: string; children: React.ReactNode }> = ({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}) => {
  const { t } = useTranslation();
  return (
    <div className={cn('w-full min-w-0', className)}>
      {label && (
        <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-3 text-sm font-medium text-ink">
          <span>{label}</span>
          {required === false && <span className="text-xs font-normal text-ink-soft">{t('form.optional')}</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-note`} className="mt-1.5 text-sm font-medium text-stop-ink">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-note`} className="mt-1.5 text-sm text-ink-soft">
            {hint}
          </p>
        )
      )}
    </div>
  );
};

const noteProps = (id: string, error?: string, hint?: React.ReactNode) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error || hint ? `${id}-note` : undefined,
});

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldProps {
  /** Mark the field as optional next to its label. */
  optional?: boolean;
  wrapClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, optional, type = 'text', className, wrapClassName, id, ...props }, ref) => {
    const { t } = useTranslation();
    const auto = useId();
    const inputId = id ?? auto;
    const [revealed, setRevealed] = useState(false);
    const isPassword = type === 'password';

    return (
      <Wrap id={inputId} label={label} hint={hint} error={error} required={optional ? false : undefined} className={wrapClassName}>
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={isPassword && revealed ? 'text' : type}
            className={cn(control, 'h-11 px-3.5', isPassword && 'pe-12', className)}
            {...noteProps(inputId, error, hint)}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setRevealed((v) => !v)}
              aria-label={revealed ? t('form.hidePassword') : t('form.showPassword')}
              aria-pressed={revealed}
              className="absolute inset-y-0 end-0 grid w-11 place-items-center rounded-xl text-ink-soft hover:text-ink"
            >
              {revealed ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
            </button>
          )}
        </div>
      </Wrap>
    );
  },
);
Input.displayName = 'Input';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldProps {
  optional?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, error, optional, className, id, rows = 3, ...props }, ref) => {
    const auto = useId();
    const inputId = id ?? auto;
    return (
      <Wrap id={inputId} label={label} hint={hint} error={error} required={optional ? false : undefined}>
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          className={cn(control, 'px-3.5 py-2.5 leading-relaxed', className)}
          {...noteProps(inputId, error, hint)}
          {...props}
        />
      </Wrap>
    );
  },
);
Textarea.displayName = 'Textarea';

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldProps {
  options: SelectOption[];
  placeholder?: string;
  wrapClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, hint, error, options, placeholder, className, wrapClassName, id, ...props }, ref) => {
    const auto = useId();
    const selectId = id ?? auto;
    return (
      <Wrap id={selectId} label={label} hint={hint} error={error} className={wrapClassName}>
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={cn(control, 'h-11 appearance-none ps-3.5 pe-10', className)}
            {...noteProps(selectId, error, hint)}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-5 -translate-y-1/2 text-ink-soft" aria-hidden />
        </div>
      </Wrap>
    );
  },
);
Select.displayName = 'Select';

export interface Choice {
  value: string;
  label: string;
  hint?: string;
  /** A small drawing at the end of the option. */
  art?: React.ReactNode;
}

export interface ChoicesProps extends FieldProps {
  options: Choice[];
  value: string;
  onChange: (value: string) => void;
  /** Set the options next to each other instead of one per line. */
  inline?: boolean;
  /** For a group whose label and error text live outside. */
  labelledBy?: string;
  describedBy?: string;
  invalid?: boolean;
}

/** Pick one of a few options, all of them in view. */
export const Choices: React.FC<ChoicesProps> = ({ label, hint, error, options, value, onChange, inline, labelledBy, describedBy, invalid }) => {
  const id = useId();
  const bad = Boolean(error || invalid);
  return (
    <div className="w-full min-w-0">
      {label && (
        <p id={`${id}-label`} className="mb-1.5 text-sm font-medium">
          {label}
        </p>
      )}
      <div
        role="radiogroup"
        aria-labelledby={labelledBy ?? (label ? `${id}-label` : undefined)}
        aria-invalid={bad || undefined}
        aria-describedby={describedBy ?? (error || hint ? `${id}-note` : undefined)}
        className={cn('gap-2', inline ? 'flex flex-wrap' : 'grid')}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2 ring-1 ring-inset transition-shadow',
              inline && 'min-w-28',
              option.value === value ? 'bg-action-soft ring-2 ring-action' : bad ? 'ring-stop' : 'ring-field hover:ring-ink',
              'has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-focus',
            )}
          >
            <input
              type="radio"
              name={id}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="pick outline-none"
            />
            <span className="min-w-0">
              <bdi>{option.label}</bdi>
              {option.hint && <span className="block text-sm text-ink-soft">{option.hint}</span>}
            </span>
            {option.art && <span className="ms-auto">{option.art}</span>}
          </label>
        ))}
      </div>
      {(error || hint) && (
        <p id={`${id}-note`} className={cn('mt-1.5 text-sm', error ? 'font-medium text-stop-ink' : 'text-ink-soft')}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
};

export interface FileInputProps extends FieldProps {
  id?: string;
  accept?: string;
  required?: boolean;
  file: File | null;
  onChange: (file: File | null) => void;
  /** The name of a file that is already uploaded, shown while `file` is empty. */
  storedName?: string;
  busy?: boolean;
  /** For a field whose label and error text live outside. */
  labelledBy?: string;
  invalid?: boolean;
}

export const FileInput: React.FC<FileInputProps> = ({
  id,
  label,
  hint,
  error,
  accept,
  required,
  file,
  onChange,
  storedName,
  busy,
  labelledBy,
  invalid,
}) => {
  const { t } = useTranslation();
  const auto = useId();
  const inputId = id ?? auto;
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const name = file?.name ?? storedName;

  // The input keeps its own copy of the file. Clear it when the form resets, and after an upload,
  // because browsers ignore the same file picked twice in a row, such as after a failed upload.
  React.useEffect(() => {
    if (!file && inputRef.current) inputRef.current.value = '';
  });

  return (
    <Wrap id={inputId} label={label} hint={hint} error={error}>
      <div
        className={cn(
          'relative flex min-h-14 items-center gap-3 rounded-xl border border-dashed border-field bg-haze px-3.5 py-2',
          'has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus',
          over && 'border-solid border-ink bg-haze-deep',
          (error || invalid) && 'border-stop',
        )}
        onDragEnter={() => setOver(true)}
        onDragLeave={() => setOver(false)}
        onDrop={() => setOver(false)}
      >
        <Paperclip className="size-5 shrink-0 text-ink-soft" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-sm">
          {busy ? t('form.uploading') : name ? <bdi className="font-medium">{name}</bdi> : <span className="text-ink-soft">{t('form.dropFile')}</span>}
        </span>
        <span className="shrink-0 rounded-lg bg-canvas px-3.5 py-1.5 text-sm font-semibold ring-1 ring-inset ring-field" aria-hidden>
          {name ? t('form.replaceFile') : t('form.chooseFile')}
        </span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          required={required && !name}
          disabled={busy}
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          aria-labelledby={labelledBy}
          {...noteProps(inputId, error, hint)}
          aria-invalid={error || invalid ? true : undefined}
        />
      </div>
    </Wrap>
  );
};

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}

export const SearchField: React.FC<SearchFieldProps> = ({ value, onChange, placeholder, className }) => {
  const { t } = useTranslation();
  return (
    <div className={cn('relative w-full sm:w-88', className)}>
      <Search className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-soft" aria-hidden />
      <input
        type="text"
        role="searchbox"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(control, 'h-11 bg-haze ps-11 pe-10 ring-transparent hover:ring-field')}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={t('common.clearSearch')}
          className="absolute inset-y-0 end-0 grid w-10 place-items-center rounded-xl text-ink-soft hover:text-ink"
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  );
};

export const Checkbox: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
  hint?: React.ReactNode;
  disabled?: boolean;
}> = ({ checked, onChange, label, hint, disabled }) => {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="pick mt-0.5"
      />
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="text-sm text-ink-soft">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
};
