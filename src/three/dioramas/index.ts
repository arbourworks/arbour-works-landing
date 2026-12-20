import type { ServiceId } from "@/content/services";
import { type Model, model } from "../model";
import { brand } from "./brand";
import { cards } from "./cards";
import { enquiry } from "./enquiry";
import { integration } from "./integration";
import { BENCH_SHOT } from "./kit";
import { letter } from "./letter";
import { orders } from "./orders";
import { portal } from "./portal";
import { process } from "./process";
import { quoting } from "./quoting";
import { saas } from "./saas";

export { BENCH_SHOT, cards, enquiry, letter, process };

/** The model that plays beside each service. Each is framed on its own, so each fills the plate. */
export const SERVICE_MODELS: Record<ServiceId, Model> = {
  integration: model(integration, BENCH_SHOT),
  quoting: model(quoting, BENCH_SHOT),
  portal: model(portal, BENCH_SHOT),
  orders: model(orders, BENCH_SHOT),
  brand: model(brand, BENCH_SHOT),
  saas: model(saas, BENCH_SHOT),
};

/** Every model on the site, so the checks cover each one. */
export const MODELS = { ...SERVICE_MODELS, process, cards, letter, enquiry } satisfies Record<string, Model>;
