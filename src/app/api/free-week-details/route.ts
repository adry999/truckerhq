import { freeWeekDetailsLead } from "@/features/free-week";
import { createLeadHandler } from "@/server/leads/create-lead-handler";

export const POST = createLeadHandler(freeWeekDetailsLead);
