import { RegisterForm } from "@/components/AuthForms";
import { ClientOnly } from "@/components/ClientOnly";

export default function Page() {
  return (
    <ClientOnly className="min-h-[34rem]">
      <RegisterForm />
    </ClientOnly>
  );
}
