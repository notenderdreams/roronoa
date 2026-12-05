import { LoginForm } from "@/components/AuthForms";
import { ClientOnly } from "@/components/ClientOnly";

export default function Page() {
  return (
    <ClientOnly className="min-h-[23rem]">
      <LoginForm />
    </ClientOnly>
  );
}
