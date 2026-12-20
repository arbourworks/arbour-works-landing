import type { ServiceId } from "@/content/services";
import { type Model, model } from "../model";
import { brand } from "./brand";
import { integration } from "./integration";
import { BENCH_SHOT } from "./kit";
import { orders } from "./orders";
import { portal } from "./portal";
import { quoting } from "./quoting";
import { saas } from "./saas";

export { cards } from "./cards";
export { enquiry } from "./enquiry";
export { BENCH_SHOT } from "./kit";
export { letter } from "./letter";
export { process } from "./process";

/** The model that plays beside each service. Each is framed on its own, so each fills the plate. */
export const SERVICE_MODELS: Record<ServiceId, Model> = {
  integration: model(integration, BENCH_SHOT),
  quoting: model(quoting, BENCH_SHOT),
  portal: model(portal, BENCH_SHOT),
  orders: model(orders, BENCH_SHOT),
  brand: model(brand, BENCH_SHOT),
  saas: model(saas, BENCH_SHOT),
};
