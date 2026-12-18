import { makeCollectionHandlers } from "@/lib/crud";
import { partnerSchema } from "@/lib/validators";
import type { Partner } from "@/lib/types";

export const partnerCrud = makeCollectionHandlers<
  typeof partnerSchema._output,
  Partner
>({
  collection: "partners",
  entity: "partner",
  permission: "partners:write",
  idPrefix: "prt",
  schema: partnerSchema,
  label: (r) => r.name,
  apply: (_db, input) => ({
    name: input.name,
    logo_url: input.logo_url,
    logo_permission: input.logo_permission,
    description: input.description,
    relationship: input.relationship,
    partnership_type: input.partnership_type,
    period_start: input.period_start,
    period_end: input.period_end,
    website_url: input.website_url,
    is_published: input.is_published,
    order: input.order,
    is_sample: false,
  }),
  onDelete: (db, rec) => {
    for (const p of db.programmes) {
      p.partner_ids = p.partner_ids.filter((pid) => pid !== rec.id);
    }
  },
  revalidate: ["/", "/partners", "/programmes"],
});
