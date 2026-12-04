"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { createItem } from "@/actions/items";
import { FormField } from "@/components/auth/FormField";
import { CodeEditorField } from "@/components/items/CodeEditorField";
import { ItemTypePicker } from "@/components/items/ItemTypePicker";
import { TextareaField } from "@/components/items/TextareaField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CreatableItemTypeSlug } from "@/lib/constants/item-types";
import { creatableItemFields, fallbackLanguageForType } from "@/lib/item-fields";
import { parseTags } from "@/lib/tags";
import { type FieldErrors, zodFieldErrors } from "@/lib/validations/form";
import { type CreateItemField, createItemSchema } from "@/lib/validations/item";

const FORM_ID = "create-item-form";
const GENERIC_ERROR = "Couldn't create this item. Please try again.";
const INVALID_FIELDS = "Please fix the highlighted fields.";

const EMPTY_VALUES = { title: "", description: "", content: "", language: "", url: "", tags: "" };

interface CreateItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultType: CreatableItemTypeSlug;
}

// "New item" modal from the top bar. The popup unmounts when closed, so every
// open starts with an empty form on the given type.
export function CreateItemDialog({ open, onOpenChange, defaultType }: CreateItemDialogProps) {
  const [pending, setPending] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  function handleOpenChange(next: boolean) {
    // Keep the dialog open while a save is in flight.
    if (!next && pending) return;
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent initialFocus={titleRef} className="gap-5 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New item</DialogTitle>
          <DialogDescription>Save a snippet, prompt, command, note or link to your vault.</DialogDescription>
        </DialogHeader>
        <CreateItemForm
          titleRef={titleRef}
          defaultType={defaultType}
          pending={pending}
          onPendingChange={setPending}
          onCreated={() => onOpenChange(false)}
          onCancel={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

interface CreateItemFormProps {
  titleRef: React.RefObject<HTMLInputElement | null>;
  defaultType: CreatableItemTypeSlug;
  pending: boolean;
  onPendingChange: (pending: boolean) => void;
  onCreated: () => void;
  onCancel: () => void;
}

function CreateItemForm({ titleRef, defaultType, pending, onPendingChange, onCreated, onCancel }: CreateItemFormProps) {
  const router = useRouter();
  const [type, setType] = useState(defaultType);
  const [values, setValues] = useState(EMPTY_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<CreateItemField>>({});
  const fields = creatableItemFields(type);

  function handleChange(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const input = {
      type,
      title: values.title,
      description: values.description,
      content: fields.content ? values.content : null,
      language: fields.language ? values.language : null,
      url: fields.url ? values.url : null,
      tags: parseTags(values.tags),
    };
    const parsed = createItemSchema.safeParse(input);
    if (!parsed.success) {
      setFieldErrors(zodFieldErrors<CreateItemField>(parsed.error));
      toast.error(INVALID_FIELDS);
      return;
    }
    setFieldErrors({});
    onPendingChange(true);

    try {
      const result = await createItem(input);
      if (result.success && result.data) {
        toast.success("Item created");
        onCreated();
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
      onPendingChange(false);
    }
  }

  return (
    <>
      <form
        id={FORM_ID}
        onSubmit={handleSubmit}
        noValidate
        className="-mx-4 max-h-[60vh] space-y-5 overflow-y-auto px-4 pb-1"
      >
        <ItemTypePicker
          value={type}
          onChange={(next) => {
            setType(next);
            setFieldErrors({});
          }}
          disabled={pending}
        />
        <FormField
          ref={titleRef}
          name="title"
          label="Title"
          value={values.title}
          onChange={handleChange}
          error={fieldErrors.title}
          required
        />
        <TextareaField
          name="description"
          label="Description"
          value={values.description}
          onChange={handleChange}
          error={fieldErrors.description}
          rows={2}
        />
        {fields.content && fields.language && (
          <CodeEditorField
            name="content"
            label="Content"
            value={values.content}
            onChange={(content) => setValues((current) => ({ ...current, content }))}
            language={values.language}
            fallbackLanguage={fallbackLanguageForType(type)}
            error={fieldErrors.content}
          />
        )}
        {fields.content && !fields.language && (
          <TextareaField
            name="content"
            label="Content"
            value={values.content}
            onChange={handleChange}
            error={fieldErrors.content}
            rows={6}
            spellCheck={false}
            className="max-h-72 text-[13px]"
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
            required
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
      </form>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel} disabled={pending}>
          Cancel
        </Button>
        <Button
          type="submit"
          form={FORM_ID}
          disabled={pending || !values.title.trim() || (fields.url && !values.url.trim())}
        >
          {pending && <Loader2 className="animate-spin" />}
          Create
        </Button>
      </DialogFooter>
    </>
  );
}
