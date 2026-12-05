"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Page, PageHeader } from "@/components/layout/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, Facts } from "@/components/ui/card";
import { SearchInput } from "@/components/ui/fields";
import { EmptyState } from "@/components/ui/states";
import { TODAY } from "@/lib/config/demo";
import { longDate } from "@/lib/format";
import { FlowStrip } from "@/features/overview/overview-view";
import { FAQ, TOPICS } from "./topics";

export function HelpView() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const has = (...text: string[]) => !q || text.join(" ").toLowerCase().includes(q);
  const topics = TOPICS.filter((t) => has(t.title, t.summary, ...t.steps));
  const faq = FAQ.filter(([question, answer]) => has(question, answer));
  return (
    <Page>
      <PageHeader title="Help & Documentation" description="Local guidance for this prototype. There is no ticketing or live support." badge={<Badge>Prototype</Badge>} />
      <SearchInput label="Search help topics" value={query} onValue={setQuery} className="max-w-xl" />
      <p role="status" className="sr-only">{topics.length} topics and {faq.length} questions shown</p>
      {!topics.length && !faq.length ? <EmptyState title="No help topics match" action={<Button onClick={() => setQuery("")}>Clear search</Button>}>Try “cover”, “shift” or “CSV”.</EmptyState> : null}
      {topics.length ? (
        <div className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {topics.map((t) => (
            <Card key={t.id} title={t.title} description={t.summary}>
              <ul className="list-disc space-y-1 pl-5 text-[13px] text-secondary">{t.steps.map((s) => <li key={s}>{s}</li>)}</ul>
              <ButtonLink size="sm" href={t.href} className="mt-3">{t.action}</ButtonLink>
            </Card>
          ))}
        </div>
      ) : null}
      <div className="grid gap-5 @3xl:grid-cols-3">
        {faq.length ? (
          <Card title="Frequently asked questions" className="@3xl:col-span-2">
            <div className="divide-y divide-line">
              {faq.map(([question, answer]) => (
                <details key={question} className="group py-1">
                  <summary className="flex list-none items-center justify-between gap-3 py-2 font-medium [&::-webkit-details-marker]:hidden">{question}<ChevronDown aria-hidden className="size-4 shrink-0 transition-transform group-open:rotate-180" /></summary>
                  <p className="pb-2 text-secondary">{answer}</p>
                </details>
              ))}
            </div>
          </Card>
        ) : null}
        <Card title="System status">
          <StatusBadge status="info" label="Prototype environment" />
          <Facts items={[["Data", "Local demo dataset"], ["Demo date", longDate(TODAY)], ["Backend", "None"], ["External integrations", "Not connected"]]} />
        </Card>
      </div>
      <FlowStrip />
    </Page>
  );
}
