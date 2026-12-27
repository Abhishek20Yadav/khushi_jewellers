import { z } from "zod";

export const updateRateBoardSchema = z.object({
  body: z.object({
    title: z.string().trim().max(120).optional().default("आज का सोना-चाँदी भाव"),
    imageUrl: z.string().trim().max(500).optional().default(""),
    goldRate: z.string().trim().max(60).optional().default(""),
    goldLabel: z.string().trim().max(80).optional().default(""),
    goldLow: z.string().trim().max(40).optional().default(""),
    goldHigh: z.string().trim().max(40).optional().default(""),
    silverRate: z.string().trim().max(60).optional().default(""),
    silverLabel: z.string().trim().max(80).optional().default(""),
    silverLow: z.string().trim().max(40).optional().default(""),
    silverHigh: z.string().trim().max(40).optional().default(""),
    rateDate: z.string().trim().max(60).optional().default(""),
    note: z.string().trim().max(240).optional().default(""),
    isActive: z.boolean().optional().default(true),
  }),
});
