"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { updateItem } from "@/actions/items";
import { FormField } from "@/components/auth/FormField";
import { ItemMeta } from "@/components/items/ItemDetailBody";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ItemDetail } from "@/lib/db/items";
import { editableItemFields } from "@/lib/item-fields";
import { formatTags, parseTags } from "@/lib/tags";
import { type FieldErrors, zodFieldErrors } from "@/lib/validations/form";
import { type UpdateItemField, updateItemSchema } from "@/lib/validations/item";

const FORM_ID = "item-edit-form";
const GENERIC_ERROR = "Couldn't save this item. Please try again.";
const INVALID_FIELDS = "Please fix the highlighted fields.";

interface TextareaFieldProps extends Omit<React.ComponentProps<"textarea">, "id" | "name"> {
  name: string;
  label: string;
  error?: string;
}

// Textarea counterpart of FormField: label, inline error, aria wiring.
function TextareaField({ name, label, error, ...props }: TextareaFieldProps) {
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

interface ItemEditFormProps {
  item: ItemDetail;
  onCancel: () => void;
  onSaved: (item: ItemDetail) => void;
}

// Edit mode of the item drawer: replaces the action bar with Save / Cancel and
// the body with inputs. Unmounts on cancel, so the next edit starts fresh.
export function ItemEditForm({ item, onCancel, onSaved }: ItemEditFormProps) {
  const router = useRouter();
  const fields = editableItemFields(item);
  const [values, setValues] = useState({
    title: item.title,
    description: item.description ?? "",
    content: item.content ?? "",
    language: item.language ?? "",
    url: item.url ?? "",
    tags: formatTags(item.tags),
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<UpdateItemField>>({});
  const [pending, setPending] = useState(false);

  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const input = {
      title: values.title,
      description: values.description,
      content: fields.content ? values.content : null,
      language: fields.language ? values.language : null,
      url: fields.url ? values.url : null,
      tags: parseTags(values.tags),
    };
    const parsed = updateItemSchema.safeParse(input);
    if (!parsed.success) {
      setFieldErrors(zodFieldErrors<UpdateItemField>(parsed.error));
      toast.error(INVALID_FIELDS);
      return;
    }
    setFieldErrors({});
    setPending(true);

    try {
      const result = await updateItem(item.id, input);
      if (result.success && result.data) {
        toast.success("Item saved");
        onSaved(result.data);
        router.refresh();
        return;
      }
      if (result.fieldErrors) setFieldErrors(result.fieldErrors);
      toast.error(result.error ?? GENERIC_ERROR);
    } catch (error) {
      // Let Next handle the redirect to sign-in when the session has expired.
      unstable_rethrow(error);
      toast.error(GENERIC_ERROR);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="flex items-center justify-end gap-2 border-b bg-popover px-4 py-2">
        <Button variant="ghost" size="sm" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" form={FORM_ID} size="sm" disabled={pending || !values.title.trim()}>
          {pending && <Loader2 className="animate-spin" />}
          Save
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto bg-background/40 p-5">
        <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-5">
          <FormField
            name="title"
            label="Title"
            value={values.title}
            onChange={handleChange}
            error={fieldErrors.title}
            required
            autoFocus
          />
          <TextareaField
            name="description"
            label="Description"
            value={values.description}
            onChange={handleChange}
            error={fieldErrors.description}
            rows={2}
          />
          {fields.content && (
            <TextareaField
              name="content"
              label="Content"
              value={values.content}
              onChange={handleChange}
              error={fieldErrors.content}
              rows={8}
              spellCheck={false}
              className={`max-h-96 text-[13px] ${fields.language ? "font-mono" : ""}`}
            />
          )}
          {fields.language && (
            <FormField
              name="language"
              label="Language"
              value={values.language}
              onChange={handleChange}
              error={fieldErrors.language}
              placeholder="e.g. typescript"
              spellCheck={false}
            />
          )}
          {fields.url && (
            <FormField
              name="url"
              label="URL"
              type="url"
              value={values.url}
              onChange={handleChange}
              error={fieldErrors.url}
              placeholder="https://"
            />
          )}
          <FormField
            name="tags"
            label="Tags"
            value={values.tags}
            onChange={handleChange}
            error={fieldErrors.tags}
            placeholder="react, hooks"
            spellCheck={false}
          />
          <ItemMeta item={item} />
        </form>
      </div>
    </>
  );
}
