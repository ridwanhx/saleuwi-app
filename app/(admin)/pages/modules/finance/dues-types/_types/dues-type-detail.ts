import { retrieveJenisIuranById } from "@/services/finance/dues-type/retrieve-dues-type-by-id";

export type DuesTypeDetail = Awaited<ReturnType<typeof retrieveJenisIuranById>>;
