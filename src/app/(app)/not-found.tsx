import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";

export default function NotFound() {
  return <EmptyState title="Record not found" action={<ButtonLink href="/overview" variant="primary">Go to Operations Overview</ButtonLink>}>There is no record with that ID in the demo dataset.</EmptyState>;
}
