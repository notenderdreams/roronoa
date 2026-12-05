"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";

export function PasswordInput(props: Omit<React.ComponentProps<typeof Input>, "type">) {
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  const checkCapsLock = (e: React.KeyboardEvent) => setCapsLock(e.getModifierState("CapsLock"));
  return (
    <div onKeyDown={checkCapsLock} onKeyUp={checkCapsLock}>
      <div className="relative">
        <Input {...props} type={visible ? "text" : "password"} className="pr-10" />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-controls={props.id}
          className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Icon className="size-4" aria-hidden />
        </button>
      </div>
      {capsLock && (
        <p role="status" className="mt-1.5 text-sm text-destructive">
          Caps Lock is on.
        </p>
      )}
    </div>
  );
}
