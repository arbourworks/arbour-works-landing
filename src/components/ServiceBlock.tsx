"use client";

import { useState } from "react";
import type { Service } from "@/content/services";
import { stepAt } from "@/lib/scroll";
import { useServiceProgress } from "@/lib/useServiceProgress";

/**
 * One service: the job, an example of it today, what the studio builds, and
 * the steps its model plays. Scrolling past moves the marker from "Today" to
 * "With us" and lights each step as the model reaches it.
 */
export function ServiceBlock({ service }: { service: Service }) {
  const [step, setStep] = useState(() => stepAt(0, service.steps.length));
  const ref = useServiceProgress<HTMLElement>(service.id, (moment, block) => {
    block.style.setProperty("--morph", String(moment));
    setStep(stepAt(moment, service.steps.length));
  });

  return (
    // The id lets other pages link to one service (/#orders). On phones the pinned plate covers the top of the
    // block, so a link lands that much further down.
    <article
      ref={ref}
      id={service.id}
      className="flex min-h-[92svh] scroll-mt-[calc((100vw-2*var(--aw-margin))*5/7+1rem)] flex-col justify-center py-16 md:min-h-svh md:scroll-mt-0"
    >
      <h3 className="text-title">{service.title}</h3>

      <dl className="mt-8 grid gap-6">
        <div>
          <dt className="text-label text-muted">Today, for example</dt>
          <dd className="mt-2">{service.today}</dd>
        </div>
        <div>
          <dt className="text-label text-muted">With us</dt>
          <dd className="mt-2">
            <strong className="font-medium">{service.name}.</strong> {service.withUs}
          </dd>
        </div>
      </dl>

      <div aria-hidden className="mt-10 flex items-center gap-3 text-label">
        <span>Today</span>
        <span className="relative h-px flex-1 bg-line">
          <span className="absolute top-1/2 left-[calc(var(--morph,0)*(100%-12px))] size-3 -translate-y-1/2 border border-ink bg-lemon" />
        </span>
        <span>With us</span>
      </div>

      <ol className="mt-6">
        {service.steps.map((text, index) => (
          <li
            key={text}
            aria-current={index === step ? "step" : undefined}
            data-state={index === step ? "now" : index < step ? "done" : "next"}
            className="group flex gap-4 border-t border-line py-3 text-muted transition-colors data-[state=done]:text-ink data-[state=now]:text-ink"
          >
            <span className="grid size-7 shrink-0 place-items-center border border-line text-label transition-colors group-data-[state=done]:border-ink group-data-[state=done]:bg-ink group-data-[state=done]:text-ivory group-data-[state=now]:border-ink group-data-[state=now]:bg-lemon">
              {index + 1}
            </span>
            <span>{text}</span>
          </li>
        ))}
      </ol>
    </article>
  );
}
