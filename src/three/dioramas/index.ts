import { Box3 } from "three";
import type { ServiceId } from "@/content/services";
import { brand } from "./brand";
import { integration } from "./integration";
import { BENCH_SHOT, type Model, model } from "./kit";
import { orders } from "./orders";
import { portal } from "./portal";
import { quoting } from "./quoting";
import { saas } from "./saas";

export { cards } from "./cards";
export { handover } from "./handover";
export type { Model } from "./kit";
export { letter } from "./letter";

/** The model that plays beside each service. */
export const SERVICE_MODELS: Record<ServiceId, Model> = {
  integration: model(integration, BENCH_SHOT),
  quoting: model(quoting, BENCH_SHOT),
  portal: model(portal, BENCH_SHOT),
  orders: model(orders, BENCH_SHOT),
  brand: model(brand, BENCH_SHOT),
  saas: model(saas, BENCH_SHOT),
};

/**
 * The service models share one bench and one camera, so that camera is
 * fitted to a box holding all six.
 */
export const BENCH_ENVELOPE = Object.values(SERVICE_MODELS).reduce(
  (all, { envelope }) => all.union(envelope),
  new Box3(),
);
export { BENCH_SHOT };
