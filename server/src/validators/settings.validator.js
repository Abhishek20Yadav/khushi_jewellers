import { z } from "zod";

export const updateShopSettingsSchema = z.object({
  body: z.object({
    ownerName: z.string().trim().max(120).optional().default("प्रो. विकास सोनी जी"),
    phone: z
      .string()
      .trim()
      .max(20)
      .refine((v) => !v || /^[0-9+\-\s]{10,15}$/.test(v), "Enter a valid 10-digit phone number")
      .optional()
      .default(""),
    whatsapp: z
      .string()
      .trim()
      .max(20)
      .refine((v) => !v || /^[0-9+\-\s]{10,15}$/.test(v), "Enter a valid 10-digit WhatsApp number")
      .optional()
      .default(""),
    timings: z.string().trim().max(120).optional().default("सुबह 10:00 – रात 8:00 बजे तक"),
    address: z
      .string()
      .trim()
      .max(240)
      .optional()
      .default("सेमरी सरेनी रोड, महरानीगंज, रायबरेली"),
  }),
});
