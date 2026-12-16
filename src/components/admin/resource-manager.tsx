"use client";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import Image from "next/image";
import { Inbox, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteRecord, setActive } from "@/lib/admin/actions";
import { newLabel, RESOURCES, type TableName } from "@/lib/admin/resources";
import { formatDate, formatPrice, formatValidity } from "@/lib/format";
import { getServiceIcon } from "@/lib/service-icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { ResourceForm, type AdminRow } from "./resource-form";

type Props = {
  table: TableName;
  rows: AdminRow[];
  suggestions: Record<string, string[]>;
  /** YYYY-MM-DD, computed on the server. */
  today: string;
};

function str(v: unknown) {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function rowTitle(table: TableName, row: AdminRow) {
  return str(row[RESOURCES[table].titleField]);
}

function rowDetails(table: TableName, row: AdminRow): string {
  switch (table) {
    case "medications":
      return [formatPrice(Number(row.price)), str(row.presentation), str(row.category)].filter(Boolean).join(" · ");
    case "promotions":
      return [str(row.discount_label), formatValidity(row.starts_at as string | null, row.ends_at as string | null)]
        .filter(Boolean)
        .join(" · ");
    case "medical_services":
      return [str(row.price_label), str(row.schedule)].filter(Boolean).join(" · ");
    case "announcements":
      return row.published_at ? formatDate(str(row.published_at)) : "";
  }
}

function rowWarning(table: TableName, row: AdminRow, today: string): string | null {
  if (table === "promotions") {
    if (row.ends_at && str(row.ends_at) < today) return "Vencida";
    if (row.starts_at && str(row.starts_at) > today) return "Programada";
  }
  if (table === "announcements" && str(row.published_at) > today) return "Programado";
  return null;
}

export function ResourceManager({ table, rows, suggestions, today }: Props) {
  const config = RESOURCES[table];
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<AdminRow | "new" | null>(null);
  const [toDelete, setToDelete] = useState<AdminRow | null>(null);
  const [deleting, startDelete] = useTransition();
  const [, startToggle] = useTransition();
  const [optimisticRows, setOptimisticActive] = useOptimistic(
    rows,
    (state, update: { id: string; is_active: boolean }) =>
      state.map((r) => (r.id === update.id ? { ...r, is_active: update.is_active } : r)),
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return optimisticRows;
    return optimisticRows.filter((r) =>
      `${rowTitle(table, r)} ${rowDetails(table, r)}`.toLowerCase().includes(q),
    );
  }, [optimisticRows, query, table]);

  const activeCount = optimisticRows.filter((r) => r.is_active).length;

  function toggle(row: AdminRow, value: boolean) {
    startToggle(async () => {
      setOptimisticActive({ id: row.id, is_active: value });
      const result = await setActive(table, row.id, value);
      if (!result.ok) toast.error(result.error);
      else toast.success(`${rowTitle(table, row)}: ${value ? config.activeLabel : config.inactiveLabel}`);
    });
  }

  function confirmDelete() {
    const row = toDelete;
    if (!row) return;
    startDelete(async () => {
      const result = await deleteRecord(table, row.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Eliminado correctamente.");
      setToDelete(null);
    });
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar…"
            className="h-10 pl-9"
            aria-label={`Buscar en ${config.title}`}
          />
        </div>
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <p className="text-sm text-muted-foreground">
            {activeCount} de {optimisticRows.length} {config.activeLabel.toLowerCase()}s
          </p>
          <Button onClick={() => setEditing("new")} className="h-10 px-4">
            <Plus /> {newLabel(config)}
          </Button>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <Inbox className="mx-auto size-8 text-slate-300" />
          <p className="mt-3 font-medium text-navy">
            {optimisticRows.length === 0 ? `Aún no hay ${config.title.toLowerCase()}` : "Sin resultados"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {optimisticRows.length === 0
              ? "Mientras tanto el sitio muestra contenido de ejemplo en esta sección."
              : "Prueba con otra búsqueda."}
          </p>
          {optimisticRows.length === 0 ? (
            <Button className="mt-5" onClick={() => setEditing("new")}>
              <Plus /> {newLabel(config)}
            </Button>
          ) : null}
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {filtered.map((row) => {
            const warning = rowWarning(table, row, today);
            const ServiceIcon = table === "medical_services" ? getServiceIcon(str(row.icon)) : null;
            const Fallback = ServiceIcon ?? Inbox;
            return (
              <li
                key={row.id}
                className={cn("flex items-center gap-3 p-3 sm:gap-4 sm:p-4", !row.is_active && "bg-slate-50/70")}
              >
                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-sky-50 sm:size-16">
                  {row.image_url ? (
                    <Image src={row.image_url} alt="" fill sizes="64px" className="object-cover" />
                  ) : (
                    <span className="flex size-full items-center justify-center text-sky-400">
                      <Fallback className="size-6" />
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setEditing(row)}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <span className={cn("truncate font-semibold text-navy", !row.is_active && "text-slate-500")}>
                      {rowTitle(table, row)}
                    </span>
                    {table === "medications" && row.is_featured ? (
                      <Badge variant="secondary">Destacado</Badge>
                    ) : null}
                    {warning ? (
                      <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-800">
                        {warning}
                      </Badge>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-muted-foreground">{rowDetails(table, row)}</span>
                </button>

                <label className="flex shrink-0 flex-col items-center gap-1 sm:flex-row sm:gap-2">
                  <Switch checked={row.is_active} onCheckedChange={(v) => toggle(row, v)} aria-label={config.activeLabel} />
                  <span
                    className={cn(
                      "w-16 text-center text-[0.7rem] font-medium sm:text-left sm:text-xs",
                      row.is_active ? "text-sky-700" : "text-slate-400",
                    )}
                  >
                    {row.is_active ? config.activeLabel : config.inactiveLabel}
                  </span>
                </label>

                <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                  <Button variant="ghost" size="icon" onClick={() => setEditing(row)} aria-label="Editar">
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setToDelete(row)}
                    aria-label="Eliminar"
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Create / edit */}
      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="flex max-h-[92dvh] flex-col gap-4 sm:max-w-2xl sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg text-navy">
              {editing === "new" ? newLabel(config) : `Editar ${config.singular}`}
            </DialogTitle>
            <DialogDescription>Los campos con * son obligatorios.</DialogDescription>
          </DialogHeader>
          {editing !== null ? (
            <ResourceForm
              key={editing === "new" ? "new" : editing.id}
              table={table}
              row={editing === "new" ? null : editing}
              suggestions={suggestions}
              today={today}
              onDone={() => setEditing(null)}
              onCancel={() => setEditing(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && !deleting && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar “{toDelete ? rowTitle(table, toDelete) : ""}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borrará definitivamente junto con su imagen. Esta acción no se puede deshacer. Si solo quieres
              ocultarlo, usa el interruptor “{config.activeLabel}”.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
              <Trash2 /> {deleting ? "Eliminando…" : "Eliminar"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
