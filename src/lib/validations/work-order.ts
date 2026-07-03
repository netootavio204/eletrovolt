import { z } from "zod";

export const workOrderStatusSchema = z.enum(["open", "scheduled", "in_progress", "paused", "finished", "cancelled"]);

export const workOrderSchema = z.object({
  planned_start_date: z.string().optional(),
  planned_end_date: z.string().optional(),
  real_start_date: z.string().optional(),
  real_end_date: z.string().optional(),
  responsible_name: z.string().trim().optional(),
  team_notes: z.string().trim().optional(),
  status: workOrderStatusSchema,
  client_notes: z.string().trim().optional(),
  internal_notes: z.string().trim().optional()
});

export type WorkOrderInput = z.infer<typeof workOrderSchema>;
