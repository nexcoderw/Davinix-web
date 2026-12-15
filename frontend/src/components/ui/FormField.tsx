import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type FieldMessageProps = {
  id: string;
  hint?: ReactNode;
  error?: ReactNode;
};

function FieldMessage({ id, hint, error }: FieldMessageProps) {
  if (error) {
    return (
      <span className="ui-field__error" id={`${id}-error`} role="alert">
        {error}
      </span>
    );
  }
  return hint ? (
    <span className="ui-field__hint" id={`${id}-hint`}>
      {hint}
    </span>
  ) : null;
}

function describedBy(id: string, hint?: ReactNode, error?: ReactNode) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export type TextFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id"
> & {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  hideLabel?: boolean;
};

export function TextField({
  id,
  label,
  hint,
  error,
  hideLabel = false,
  className = "",
  ...props
}: TextFieldProps) {
  return (
    <div className={`ui-field ${className}`.trim()}>
      <label className={hideLabel ? "sr-only" : "ui-field__label"} htmlFor={id}>
        {label}
      </label>
      <input
        {...props}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
      />
      <FieldMessage id={id} hint={hint} error={error} />
    </div>
  );
}

export type TextAreaFieldProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "id"
> & {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  hideLabel?: boolean;
};

export function TextAreaField({
  id,
  label,
  hint,
  error,
  hideLabel = false,
  className = "",
  ...props
}: TextAreaFieldProps) {
  return (
    <div className={`ui-field ${className}`.trim()}>
      <label className={hideLabel ? "sr-only" : "ui-field__label"} htmlFor={id}>
        {label}
      </label>
      <textarea
        {...props}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
      />
      <FieldMessage id={id} hint={hint} error={error} />
    </div>
  );
}

export type SelectFieldProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "id"
> & {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
};

export function SelectField({
  id,
  label,
  hint,
  error,
  children,
  className = "",
  ...props
}: SelectFieldProps) {
  return (
    <div className={`ui-field ${className}`.trim()}>
      <label className="ui-field__label" htmlFor={id}>
        {label}
      </label>
      <select
        {...props}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
      >
        {children}
      </select>
      <FieldMessage id={id} hint={hint} error={error} />
    </div>
  );
}
