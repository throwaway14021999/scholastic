import * as React from "react";
import { Circle } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Minimal radio group built on native input[type=radio]. Arrow keys work
 * automatically since browsers group radios by `name`. We use the form-association
 * for a11y; visual styling lives on the sibling label.
 */

interface RadioGroupContext {
  name: string;
  value: string | undefined;
  onValueChange: (v: string) => void;
  disabled?: boolean;
}

const Ctx = React.createContext<RadioGroupContext | null>(null);

interface RadioGroupProps {
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  disabled?: boolean;
  className?: string;
  "aria-labelledby"?: string;
  "aria-label"?: string;
  children: React.ReactNode;
}

let nameCounter = 0;

export function RadioGroup({
  name,
  value,
  defaultValue,
  onValueChange,
  disabled,
  className,
  children,
  ...aria
}: RadioGroupProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const ctlValue = value ?? internal;
  const generatedName = React.useMemo(() => `rg-${++nameCounter}`, []);
  const groupName = name ?? generatedName;

  return (
    <Ctx.Provider
      value={{
        name: groupName,
        value: ctlValue,
        onValueChange: (v) => {
          if (value == null) setInternal(v);
          onValueChange?.(v);
        },
        disabled,
      }}
    >
      <div role="radiogroup" className={cn("space-y-1.5", className)} {...aria}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

interface RadioGroupItemProps {
  value: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function RadioGroupItem({
  value,
  id,
  disabled,
  className,
  children,
}: RadioGroupItemProps) {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("RadioGroupItem must be used inside <RadioGroup>");
  const checked = ctx.value === value;
  const autoId = React.useId();
  const inputId = id ?? autoId;
  const isDisabled = disabled || ctx.disabled;

  return (
    <label
      htmlFor={inputId}
      className={cn(
        "flex items-start gap-3 rounded-md border p-3 text-sm transition-colors cursor-pointer",
        "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1",
        checked
          ? "border-teal-deep bg-teal/5"
          : "border-border bg-card hover:bg-muted/40",
        isDisabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <input
        type="radio"
        id={inputId}
        name={ctx.name}
        value={value}
        checked={checked}
        disabled={isDisabled}
        onChange={() => ctx.onValueChange(value)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 transition-colors",
          checked
            ? "border-teal-deep"
            : "border-input",
        )}
      >
        {checked ? <Circle className="h-2 w-2 fill-teal-deep text-teal-deep" /> : null}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  );
}
