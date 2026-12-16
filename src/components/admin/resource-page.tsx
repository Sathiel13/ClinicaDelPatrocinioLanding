import { getAdminRows, todayInMexico } from "@/lib/admin/data";
import { RESOURCES, type TableName } from "@/lib/admin/resources";
import { ResourceManager } from "./resource-manager";

/** Server wrapper: page header + data for one admin table. Render inside <Suspense>. */
export async function ResourcePage({ table }: { table: TableName }) {
  const config = RESOURCES[table];
  const { rows, suggestions } = await getAdminRows(table);
  return (
    <>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-navy">{config.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{config.description}</p>
      </header>
      <ResourceManager table={table} rows={rows} suggestions={suggestions} today={todayInMexico()} />
    </>
  );
}
