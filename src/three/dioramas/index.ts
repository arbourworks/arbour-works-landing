import type { ServiceId } from "@/content/services";
import type { Model, Part } from "../model";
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

/**
 * The model that plays beside each service. All are shot from BENCH_SHOT,
 * and each is framed on its own so it fills the plate.
 */
export const SERVICE_MODELS: Record<ServiceId, readonly Part[]> = { integration, quoting, portal, orders, brand, saas };

/** Every model that plays on a plate of its own. With SERVICE_MODELS, the checks cover each one. */
export const STANDALONE_MODELS = { process, cards, letter, enquiry } satisfies Record<string, Model>;
