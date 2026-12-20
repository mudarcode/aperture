import Link from "next/link";
import { EmptyState } from "@/components/ui/states";
import { Card } from "@/components/ui/card";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Card>
      <EmptyState title="Not found">
        <p>That page, service, or trace doesn&apos;t exist, or it has aged out of storage.</p>
        <Link className={buttonClass({ className: "mt-4" })} href="/services">
          Back to services
        </Link>
      </EmptyState>
    </Card>
  );
}
