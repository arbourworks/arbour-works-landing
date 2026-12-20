import { PROCESS } from "@/content/process";
import { Plate } from "../Plate";

export function Process() {
  return (
    <section className="page-grid mt-24 md:mt-40">
      <h2 className="col-span-full text-section">How a job runs</h2>
      <Plate scene="process" surface="plate" className="col-span-full mt-10 md:col-span-7 md:mt-12 md:self-start" />
      <ol className="col-span-full mt-10 md:col-span-4 md:col-start-9 md:mt-12">
        {PROCESS.map((step, index) => (
          <li key={step.title} className="flex gap-6 border-t border-line py-5 last:border-b">
            <span className="w-6 shrink-0 pt-1 text-label text-muted">{index + 1}</span>
            <div>
              <h3 className="text-intro">{step.title}</h3>
              <p className="mt-1 text-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
