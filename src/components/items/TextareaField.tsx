import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TextareaFieldProps extends Omit<React.ComponentProps<"textarea">, "id" | "name"> {
  name: string;
  label: string;
  error?: string;
}

// Textarea counterpart of FormField: label, inline error, aria wiring.
export function TextareaField({ name, label, error, ...props }: TextareaFieldProps) {
  const errorId = `${name}-error`;

  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Textarea
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
