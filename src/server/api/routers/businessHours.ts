import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { supabase } from "~/server/supabaseClient";

export const businessHoursRouter = createTRPCRouter({
  list: publicProcedure.query(async () => {
    const { data, error } = await supabase
      .from("business_hours")
      .select("*")
      .order("day_of_week", { ascending: true });
    if (error) throw new Error(error.message);
    return data;
  }),

  update: publicProcedure
    .input(
      z.array(
        z.object({
          id: z.number(),
          day_of_week: z.number(),
          open_time: z.string(),
          close_time: z.string(),
          closed: z.boolean(),
        }),
      ),
    )
    .mutation(async ({ input }) => {
      // Batch update each day
      const updated: any[] = [];
      for (const day of input) {
        const { data, error } = await supabase
          .from("business_hours")
          .update(day)
          .eq("id", day.id)
          .select()
          .single();
        if (error) throw new Error(error.message);
        updated.push(data);
      }
      return updated;
    }),
});
