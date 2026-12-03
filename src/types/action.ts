import type { FieldErrors } from "@/lib/validations/form";

export interface ActionResult<Field extends string = never, Data = null> {
  success: boolean;
  data: Data | null;
  error: string | null;
  fieldErrors?: FieldErrors<Field>;
}
