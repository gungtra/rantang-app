import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { IconClose, IconSearch, IconWarning } from "@/components/ui/icons";

export interface BaseFieldProps {
  /** Visible Indonesian label associated with the form control. */
  label: string;
  /** Optional helper hint linked via aria-describedby. */
  hint?: string;
  /** Optional validation error message; marks control aria-invalid and links via aria-describedby. */
  error?: string;
}

export interface TextFieldProps
  extends BaseFieldProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Additional classes applied directly to the native <input>. */
  inputClassName?: string;
  /** Optional decorative leading element (icon or prefix text). */
  leading?: ReactNode;
  /** Optional trailing element (unit or action). */
  trailing?: ReactNode;
}

export interface NumberFieldProps
  extends BaseFieldProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Additional classes applied directly to the native <input type="number">. */
  inputClassName?: string;
  /** Optional prefix label rendered inside the input frame (e.g. "Rp"). */
  prefix?: string;
  /** Optional unit suffix rendered inside the input frame (e.g. "kkal", "menit", "g"). */
  suffix?: string;
}

export interface SelectFieldOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectFieldProps
  extends BaseFieldProps,
    Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  /** Additional classes applied directly to the native <select>. */
  selectClassName?: string;
  /** Declarative option list (alternative to passing <option> children). */
  options?: readonly SelectFieldOption[];
  /** Optional disabled placeholder option shown at the top when options are used. */
  placeholder?: string;
}

export interface SearchFieldProps
  extends BaseFieldProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Additional classes applied directly to the native <input type="search">. */
  inputClassName?: string;
  /** Visually hides the label text while keeping a real <label> for assistive technology. */
  hideLabel?: boolean;
  /** When provided alongside a non-empty value, renders an accessible 44x44 clear button. */
  onClear?: () => void;
  /** Accessible Indonesian name for the clear button. Defaults to "Hapus pencarian". */
  clearLabel?: string;
}

export interface TextAreaProps
  extends BaseFieldProps,
    TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Additional classes applied directly to the native <textarea>. */
  textareaClassName?: string;
}

function buildDescribedBy(
  errorId: string | undefined,
  hintId: string | undefined,
  callerDescribedBy: string | undefined,
): string | undefined {
  const ids = [errorId, hintId, callerDescribedBy].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

function getControlClasses({
  hasError,
  disabled,
  extra,
}: {
  hasError: boolean;
  disabled?: boolean;
  extra?: string;
}): string {
  const stateClasses = disabled
    ? "bg-surface-sunken text-ink-subtle border border-line-strong cursor-not-allowed"
    : hasError
      ? "bg-surface text-ink border-2 border-danger hover:border-danger-hover"
      : "bg-surface text-ink border border-line-strong hover:border-ink-muted focus:border-focus";

  return [
    "rantang-control w-full rounded-sm text-base leading-normal",
    "placeholder:text-ink-subtle read-only:bg-surface-muted",
    "transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
    stateClasses,
    extra ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

function FieldLabel({
  htmlFor,
  label,
  required,
  srOnly = false,
}: {
  htmlFor: string;
  label: string;
  required?: boolean;
  srOnly?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={srOnly ? "sr-only" : "text-sm font-semibold text-ink"}
    >
      {label}
      {required ? (
        <span className="ml-0.5 text-danger-ink" aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
  );
}

function FieldMessages({
  hint,
  hintId,
  error,
  errorId,
}: {
  hint?: string;
  hintId?: string;
  error?: string;
  errorId?: string;
}) {
  return (
    <>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 text-sm font-medium text-danger-ink"
        >
          <IconWarning size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
    </>
  );
}

/**
 * Single-line text input with visible Indonesian label, helper hint, and accessible error state.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  {
    label,
    hint,
    error,
    leading,
    trailing,
    id,
    className,
    inputClassName,
    type = "text",
    disabled,
    required,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = buildDescribedBy(errorId, hintId, ariaDescribedBy);
  const hasError = Boolean(error);

  const paddingClasses = [
    "min-h-11 py-2.5",
    leading ? "pl-10" : "px-3.5",
    trailing ? "pr-11" : leading ? "pr-3.5" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className ? `flex flex-col gap-1.5 ${className}` : "flex flex-col gap-1.5"}>
      <FieldLabel htmlFor={fieldId} label={label} required={required} />

      <div className="relative flex items-center">
        {leading ? (
          <span
            className={`pointer-events-none absolute left-3 inline-flex items-center ${
              disabled ? "text-ink-subtle" : "text-ink-muted"
            }`}
            aria-hidden="true"
          >
            {leading}
          </span>
        ) : null}

        <input
          ref={ref}
          id={fieldId}
          type={type}
          disabled={disabled}
          required={required}
          aria-invalid={ariaInvalid ?? (hasError ? true : undefined)}
          aria-describedby={describedBy}
          className={getControlClasses({
            hasError,
            disabled,
            extra: `${paddingClasses} ${inputClassName ?? ""}`.trim(),
          })}
          {...props}
        />

        {trailing ? (
          <span
            className={`absolute right-3 inline-flex items-center text-sm font-medium ${
              disabled ? "text-ink-subtle" : "text-ink-muted"
            }`}
          >
            {trailing}
          </span>
        ) : null}
      </div>

      <FieldMessages hint={hint} hintId={hintId} error={error} errorId={errorId} />
    </div>
  );
});

TextField.displayName = "TextField";

/**
 * Numeric input with tabular numerals and optional Indonesian prefix/unit suffix (e.g. "Rp", "kkal").
 */
export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField(
  {
    label,
    hint,
    error,
    prefix,
    suffix,
    id,
    className,
    inputClassName,
    inputMode = "decimal",
    disabled,
    required,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const prefixId = prefix ? `${fieldId}-prefix` : undefined;
  const suffixId = suffix ? `${fieldId}-suffix` : undefined;
  const describedBy =
    [errorId, prefixId, suffixId, hintId, ariaDescribedBy].filter(Boolean).join(" ") ||
    undefined;
  const hasError = Boolean(error);

  const paddingClasses = [
    "tabular-rupiah min-h-11 py-2.5",
    prefix ? "pl-11" : "pl-3.5",
    suffix ? "pr-16" : "pr-3.5",
  ].join(" ");

  return (
    <div className={className ? `flex flex-col gap-1.5 ${className}` : "flex flex-col gap-1.5"}>
      <FieldLabel htmlFor={fieldId} label={label} required={required} />

      <div className="relative flex items-center">
        {prefix ? (
          <span
            id={prefixId}
            className={`pointer-events-none absolute left-3.5 text-sm font-semibold select-none ${
              disabled ? "text-ink-subtle" : "text-ink-muted"
            }`}
          >
            {prefix}
          </span>
        ) : null}

        <input
          ref={ref}
          id={fieldId}
          type="number"
          inputMode={inputMode}
          disabled={disabled}
          required={required}
          aria-invalid={ariaInvalid ?? (hasError ? true : undefined)}
          aria-describedby={describedBy}
          className={getControlClasses({
            hasError,
            disabled,
            extra: `${paddingClasses} ${inputClassName ?? ""}`.trim(),
          })}
          {...props}
        />

        {suffix ? (
          <span
            id={suffixId}
            className={`pointer-events-none absolute right-3.5 text-sm font-medium select-none ${
              disabled ? "text-ink-subtle" : "text-ink-muted"
            }`}
          >
            {suffix}
          </span>
        ) : null}
      </div>

      <FieldMessages hint={hint} hintId={hintId} error={error} errorId={errorId} />
    </div>
  );
});

NumberField.displayName = "NumberField";

/**
 * Native <select> field supporting either declarative `options` or `<option>` children.
 */
export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  {
    label,
    hint,
    error,
    options,
    placeholder,
    id,
    className,
    selectClassName,
    disabled,
    required,
    children,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = buildDescribedBy(errorId, hintId, ariaDescribedBy);
  const hasError = Boolean(error);

  return (
    <div className={className ? `flex flex-col gap-1.5 ${className}` : "flex flex-col gap-1.5"}>
      <FieldLabel htmlFor={fieldId} label={label} required={required} />

      <div className="relative flex items-center">
        <select
          ref={ref}
          id={fieldId}
          disabled={disabled}
          required={required}
          aria-invalid={ariaInvalid ?? (hasError ? true : undefined)}
          aria-describedby={describedBy}
          className={getControlClasses({
            hasError,
            disabled,
            extra: `min-h-11 appearance-none py-2.5 pl-3.5 pr-11 ${selectClassName ?? ""}`.trim(),
          })}
          {...props}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>

        {/* Decorative dropdown chevron matching Rantang 1.75px icon stroke */}
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className={`pointer-events-none absolute right-3 ${
            disabled ? "text-ink-subtle" : "text-ink-muted"
          }`}
        >
          <path
            d="M6.5 9.5L12 15L17.5 9.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <FieldMessages hint={hint} hintId={hintId} error={error} errorId={errorId} />
    </div>
  );
});

SelectField.displayName = "SelectField";

/**
 * Search field with leading search icon and optional 44x44 accessible clear button.
 */
export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  {
    label,
    hint,
    error,
    hideLabel = false,
    onClear,
    clearLabel = "Hapus pencarian",
    id,
    className,
    inputClassName,
    value,
    disabled,
    required,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = buildDescribedBy(errorId, hintId, ariaDescribedBy);
  const hasError = Boolean(error);

  const hasClearableValue =
    Boolean(onClear) &&
    !disabled &&
    value !== undefined &&
    value !== null &&
    String(value).length > 0;

  return (
    <div className={className ? `flex flex-col gap-1.5 ${className}` : "flex flex-col gap-1.5"}>
      <FieldLabel htmlFor={fieldId} label={label} required={required} srOnly={hideLabel} />

      <div className="relative flex items-center">
        <span
          className={`pointer-events-none absolute left-3 inline-flex items-center ${
            disabled ? "text-ink-subtle" : "text-ink-muted"
          }`}
          aria-hidden="true"
        >
          <IconSearch size={20} />
        </span>

        <input
          ref={ref}
          id={fieldId}
          type="search"
          value={value}
          disabled={disabled}
          required={required}
          aria-invalid={ariaInvalid ?? (hasError ? true : undefined)}
          aria-describedby={describedBy}
          className={getControlClasses({
            hasError,
            disabled,
            extra: [
              "min-h-11 py-2.5 pl-10",
              hasClearableValue ? "pr-12 rantang-search-has-clear" : "pr-3.5",
              inputClassName ?? "",
            ]
              .filter(Boolean)
              .join(" "),
          })}
          {...props}
        />

        {hasClearableValue ? (
          <button
            type="button"
            onClick={onClear}
            aria-label={clearLabel}
            className="rantang-control absolute right-0 inline-flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-sm text-ink-muted hover:text-ink hover:bg-surface-muted active:bg-surface-sunken"
          >
            <IconClose size={18} />
          </button>
        ) : null}
      </div>

      <FieldMessages hint={hint} hintId={hintId} error={error} errorId={errorId} />
    </div>
  );
});

SearchField.displayName = "SearchField";

/**
 * Multi-line text area with visible Indonesian label, helper hint, and accessible error state.
 */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  {
    label,
    hint,
    error,
    id,
    className,
    textareaClassName,
    rows = 3,
    disabled,
    required,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = buildDescribedBy(errorId, hintId, ariaDescribedBy);
  const hasError = Boolean(error);

  return (
    <div className={className ? `flex flex-col gap-1.5 ${className}` : "flex flex-col gap-1.5"}>
      <FieldLabel htmlFor={fieldId} label={label} required={required} />

      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        disabled={disabled}
        required={required}
        aria-invalid={ariaInvalid ?? (hasError ? true : undefined)}
        aria-describedby={describedBy}
        className={getControlClasses({
          hasError,
          disabled,
          extra: `min-h-24 resize-y px-3.5 py-2.5 leading-relaxed ${textareaClassName ?? ""}`.trim(),
        })}
        {...props}
      />

      <FieldMessages hint={hint} hintId={hintId} error={error} errorId={errorId} />
    </div>
  );
});

TextArea.displayName = "TextArea";
