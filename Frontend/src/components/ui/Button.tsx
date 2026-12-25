import React, { ButtonHTMLAttributes, forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';

type Variant = 'primary' | 'outline' | 'quiet' | 'danger' | 'dangerQuiet';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
  icon?: React.ReactNode;
}

const variants: Record<Variant, string> = {
  primary: 'bg-action text-action-ink hover:bg-action-hover',
  outline: 'text-ink ring-[1.5px] ring-inset ring-field hover:ring-ink hover:bg-haze',
  quiet: 'text-ink hover:bg-haze-deep',
  danger: 'bg-stop text-stop-fill-ink hover:brightness-90',
  dangerQuiet: 'text-stop-ink hover:bg-stop-soft',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
};

export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', className?: string) =>
  cn(
    'relative inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full font-medium transition-colors duration-150',
    'disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  );

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, className, variant, size, isLoading = false, icon, disabled, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={buttonClass(variant, size, className)}
      {...props}
    >
      {isLoading && <Loader2 className="absolute size-5 animate-spin" aria-hidden />}
      {icon && (
        <span className={cn('inline-flex shrink-0 [&_svg]:size-[1.125em]', isLoading && 'opacity-0')} aria-hidden>
          {icon}
        </span>
      )}
      <span className={cn(isLoading && 'opacity-0')}>{children}</span>
    </button>
  ),
);
Button.displayName = 'Button';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Read aloud and shown as a tooltip. */
  label: string;
  tone?: 'ink' | 'danger' | 'header';
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, tone = 'ink', className, children, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-grid size-10 shrink-0 place-items-center rounded-full transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-35 [&_svg]:size-5',
        tone === 'ink' && 'text-ink-soft hover:bg-haze-deep hover:text-ink',
        tone === 'danger' && 'text-ink-soft hover:bg-stop-soft hover:text-stop-ink',
        tone === 'header' && 'text-header-ink hover:bg-header-raise focus-visible:outline-[#ffbd43]',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
);
IconButton.displayName = 'IconButton';

/** A name in the text that opens its record. */
export const TextButton: React.FC<ButtonHTMLAttributes<HTMLButtonElement>> = ({ className, type = 'button', ...props }) => (
  <button
    type={type}
    className={cn('text-start underline decoration-field underline-offset-4 transition-colors duration-150 hover:decoration-ink', className)}
    {...props}
  />
);
