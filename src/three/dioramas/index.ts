import { SERVICE_IDS, type ServiceId } from "@/content/services";
import type { Model, Part } from "../model";
import { brand } from "./brand";
import { cards } from "./cards";
import { enquiry } from "./enquiry";
import { integration } from "./integration";
import { BENCH_SHOT } from "./kit";
import { letter } from "./letter";
import { map } from "./map";
import { orders } from "./orders";
import { portal } from "./portal";
import { process } from "./process";
import { quoting } from "./quoting";
import { saas } from "./saas";

export { BENCH_SHOT };

/**
 * The model that plays beside each service. All are shot from BENCH_SHOT,
 * and each is framed on its own so it fills the plate.
 */
export const SERVICE_MODELS: Record<ServiceId, readonly Part[]> = { integration, quoting, portal, orders, brand, saas };

/**
 * Each service's model on a plate of its own, shot as on the bench. Built
 * once, because Rig measures a model's camera once per model object.
 */
export const SERVICE_PLATES = Object.fromEntries(
  SERVICE_IDS.map((id) => [id, { parts: SERVICE_MODELS[id], shot: BENCH_SHOT }]),
) as Record<ServiceId, Model>;

/** Every other model that plays on a plate of its own. With SERVICE_PLATES, the checks cover each one. */
export const STANDALONE_MODELS = { process, cards, letter, enquiry, map } satisfies Record<string, Model>;
