import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { specialDateName } from "@/lib/specialDateEvents";

export function SpecialDateWearNotice({ date }: { date: string }) {
  const { user } = useAuth();
  const { data: country } = useQuery({
    queryKey: ["special-date-country", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("country").eq("id", user!.id).maybeSingle();
      if (error) throw error;
      return data?.country ?? "";
    },
  });
  const holiday = specialDateName(date, country);
  if (!holiday) return null;
  return <p role="status" className="rounded-lg bg-primary/10 p-3 text-sm text-foreground">
    {holiday} will be recorded automatically in Events. Any personal event stays linked.
  </p>;
}