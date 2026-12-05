"use client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";

export default function Error({ reset }: { reset: () => void }) {
  return <EmptyState title="This view could not be shown" action={<Button variant="primary" onClick={reset}>Try again</Button>}>Something went wrong while preparing the demo data.</EmptyState>;
}
