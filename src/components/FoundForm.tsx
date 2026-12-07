"use client";

import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { createFoundReport } from "@/actions/found";
import { LocationPicker } from "@/components/LocationPicker";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_LABELS, foundReportSchema, ITEM_CATEGORIES } from "@/lib/schemas";

const MAX_PHOTO_SIZE = 4 * 1024 * 1024;
const control = "h-11";

// <input type="datetime-local"> gives device-local time; the server schema wants ISO.
const formSchema = foundReportSchema.extend({
  foundAt: z
    .string()
    .transform((v) => (Number.isNaN(Date.parse(v)) ? "" : new Date(v).toISOString()))
    .pipe(foundReportSchema.shape.foundAt),
});
type FormInput = z.input<typeof formSchema>;
type FormOutput = z.output<typeof formSchema>;

/** "YYYY-MM-DDTHH:mm" in the device's timezone. */
function localNow() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

async function uploadPhoto(file: File): Promise<{ imageKey: string } | { error: string }> {
  const body = new FormData();
  body.set("image", file);
  const res = await fetch("/api/uploads/found-image", { method: "POST", body });
  return res.json();
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 border-t border-white/60 pt-5 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#b35a1c]">
      <span className="size-1.5 rounded-full bg-[#f97316]" aria-hidden />
      {children}
    </h2>
  );
}

export function FoundForm() {
  const [photo, setPhoto] = useState<File>();
  const [preview, setPreview] = useState<string>();
  const photoInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<FormOutput & { reportId: string }>();
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control: form,
    formState,
  } = useForm<FormInput, unknown, FormOutput>({ resolver: zodResolver(formSchema) });
  const e = formState.errors;
  const [latitude, longitude] = useWatch({ control: form, name: ["latitude", "longitude"] });

  function choosePhoto(file?: File) {
    setPhoto(file);
    setPreview(file && URL.createObjectURL(file));
  }

  // Frees the previous preview when it is replaced or the form closes.
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  // Set on the client so it matches the device clock.
  useEffect(() => {
    if (!done) setValue("foundAt", localNow());
  }, [done, setValue]);

  async function onSubmit(data: FormOutput) {
    setError(undefined);
    if (photo && photo.size > MAX_PHOTO_SIZE) return setError("The photo must be 4 MB or smaller.");
    try {
      const upload = photo ? await uploadPhoto(photo) : undefined;
      if (upload && "error" in upload) return setError(upload.error);
      const result = await createFoundReport({ ...data, imageKey: upload?.imageKey });
      if ("error" in result) return setError(result.error);
      setDone({ ...data, reportId: result.reportId });
    } catch (err) {
      unstable_rethrow(err); // lets the login redirect through
      setError("Could not submit the report. Please try again.");
    }
  }

  if (done) {
    return (
      <section aria-live="polite" className="animate-in fade-in slide-in-from-bottom-2">
        <p className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#b35a1c]">
          <span className="size-1.5 rounded-full bg-[#f97316]" aria-hidden />
          Report submitted
        </p>
        <p className="mt-3 font-display text-5xl font-bold tabular-nums tracking-[-0.03em] text-[#24211c] sm:text-6xl">
          {done.reportId}
        </p>
        <p className="mt-5 max-w-prose font-semibold text-[#797267] leading-relaxed">
          Hand the item to an administrator and quote this number. The report stays awaiting
          handover until they confirm they hold it.
        </p>
        <dl className="glass-inset mt-7 grid grid-cols-[7rem_1fr] gap-y-3 rounded-2xl p-4 font-semibold text-sm">
          <dt className="text-[#8a8377]">Item</dt>
          <dd>{done.name}</dd>
          <dt className="text-[#8a8377]">Category</dt>
          <dd>{CATEGORY_LABELS[done.category]}</dd>
          <dt className="text-[#8a8377]">Place</dt>
          <dd>{done.location}</dd>
        </dl>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button
            size="lg"
            variant="outline"
            onClick={() =>
              navigator.clipboard.writeText(done.reportId).then(
                () => toast.success("Report number copied"),
                () => toast.error("Could not copy. Select the number instead."),
              )
            }
          >
            Copy number
          </Button>
          <Button
            size="lg"
            onClick={() => {
              reset();
              choosePhoto(undefined);
              setDone(undefined);
            }}
          >
            Report another item
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href={`/my-reports/${done.reportId}`}>View this report</Link>
          </Button>
        </div>
      </section>
    );
  }

  const locationError = e.latitude?.message ?? e.longitude?.message;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      <div className="space-y-6">
        <SectionLabel>The item</SectionLabel>
        <FieldGroup>
          <Field data-invalid={!!e.name}>
            <FieldLabel htmlFor="name">What is it</FieldLabel>
            <Input
              id="name"
              className={control}
              placeholder="Black Casio calculator"
              aria-invalid={!!e.name}
              {...register("name")}
            />
            <FieldError>{e.name?.message}</FieldError>
          </Field>
          <Field data-invalid={!!e.category}>
            <FieldLabel htmlFor="category">Category</FieldLabel>
            <select
              id="category"
              defaultValue=""
              className="glass-field h-11 w-full rounded-2xl px-3 font-body text-sm font-semibold text-[#3d3831] outline-none focus-visible:border-[#f97316]/50 focus-visible:ring-4 focus-visible:ring-[#f97316]/20 aria-invalid:border-destructive"
              aria-invalid={!!e.category}
              {...register("category")}
            >
              <option value="" disabled>
                Select a category
              </option>
              {ITEM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
            <FieldError>{e.category?.message}</FieldError>
          </Field>
          <Field data-invalid={!!e.description}>
            <FieldLabel htmlFor="description">Description</FieldLabel>
            <Textarea
              id="description"
              className="min-h-28"
              placeholder="Colour, brand, marks, what is inside. Leave out details only the owner would know."
              aria-invalid={!!e.description}
              {...register("description")}
            />
            <FieldError>{e.description?.message}</FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor="photo">Photo (optional)</FieldLabel>
            <Input
              id="photo"
              ref={photoInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={`${control} py-2`}
              onChange={(ev) => choosePhoto(ev.target.files?.[0])}
            />
            <FieldDescription>JPEG, PNG or WebP, up to 4 MB.</FieldDescription>
            {preview && (
              <div className="flex items-end gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img
                  src={preview}
                  alt="Selected photo"
                  className="h-32 w-32 rounded-md border object-cover"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (photoInput.current) photoInput.current.value = "";
                    choosePhoto(undefined);
                  }}
                >
                  Remove photo
                </Button>
              </div>
            )}
          </Field>
        </FieldGroup>
      </div>

      <div className="space-y-6">
        <SectionLabel>Where and when</SectionLabel>
        <FieldGroup>
          <Field data-invalid={!!e.foundAt}>
            <FieldLabel htmlFor="foundAt">Found on</FieldLabel>
            <Input
              id="foundAt"
              type="datetime-local"
              className={`${control} sm:w-64`}
              aria-invalid={!!e.foundAt}
              {...register("foundAt")}
            />
            <FieldError>{e.foundAt?.message}</FieldError>
          </Field>
          <Field data-invalid={!!locationError}>
            <FieldLabel>Approximate location</FieldLabel>
            <FieldDescription>
              The map opens at your position. Move it until the marker sits where you found the
              item, then select the location.
            </FieldDescription>
            <LocationPicker
              value={latitude === undefined ? null : { lat: latitude, lng: longitude }}
              onChange={({ lat, lng }) => {
                setValue("latitude", lat, { shouldValidate: formState.isSubmitted });
                setValue("longitude", lng, { shouldValidate: formState.isSubmitted });
              }}
              invalid={!!locationError}
            />
            <FieldError>{locationError}</FieldError>
          </Field>
          <Field data-invalid={!!e.location}>
            <FieldLabel htmlFor="location">Place</FieldLabel>
            <Input
              id="location"
              className={control}
              placeholder="Second floor corridor, outside the library"
              aria-invalid={!!e.location}
              {...register("location")}
            />
            <FieldError>{e.location?.message}</FieldError>
          </Field>
        </FieldGroup>
      </div>

      <div className="space-y-3">
        <FieldError>{error}</FieldError>
        <Button size="lg" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? "Submitting…" : "Submit report"}
        </Button>
      </div>
    </form>
  );
}
