import type { Metadata } from "next";
import { FoundForm } from "@/components/FoundForm";
import { requireUser } from "@/lib/guards";

export const metadata: Metadata = { title: "Report a found item" };

const steps = [
  "Describe the item and choose its category.",
  "Mark roughly where you found it on the map.",
  "Hand the item to an administrator and quote the report number you receive.",
];

export default async function NewFoundReportPage() {
  const user = await requireUser();
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-12 py-4 lg:grid-cols-[17rem_1fr] lg:gap-20 lg:py-12">
      <aside className="stagger lg:sticky lg:top-12 lg:self-start">
        <h1 className="font-heading text-4xl leading-[1.1] tracking-tight">Report a found item</h1>
        <ol className="mt-8 space-y-5 text-sm leading-relaxed text-muted-foreground">
          {steps.map((step, i) => (
            <li key={step} className="grid grid-cols-[1.5rem_1fr]">
              <span className="font-mono tabular-nums text-foreground">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-8 border-t pt-4 text-sm text-muted-foreground">
          Reporting as {user.name}
          <span className="block font-mono tabular-nums">{String(user.studentId)}</span>
        </p>
      </aside>
      <div className="blur-in [--delay:200ms]">
        <FoundForm />
      </div>
    </div>
  );
}
