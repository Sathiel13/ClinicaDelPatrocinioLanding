@AGENTS.md

# Clínica y Farmacia del Patrocinio — Portal promocional + Panel admin

Portal **informativo y promocional** (NO es tienda en línea: sin carrito, sin pagos).
Muestra promociones, medicamentos destacados, servicios médicos y avisos, y un panel
`/admin` protegido para que el encargado gestione el contenido e imágenes.

## Stack

- **Next.js 16 (App Router) + TypeScript**, carpeta `src/`, alias `@/*`.
  - Ojo: en Next 16 el antiguo `middleware.ts` se llama **`proxy.ts`** (`src/proxy.ts`, export `proxy`).
  - Antes de usar una API de Next, revisa `node_modules/next/dist/docs/`.
- **Tailwind CSS v4** (configuración en `src/app/globals.css`, sin `tailwind.config`).
- **shadcn/ui** (estilo `base-nova`, componentes en `src/components/ui`) + **lucide-react**.
- **Supabase**: PostgreSQL + Auth (correo/contraseña) + Storage (bucket público `media`).
  - `@supabase/ssr` para clientes con cookies; `@supabase/supabase-js` como base.
- **Despliegue:** Vercel.

## Estructura

```
src/
  app/
    page.tsx                # Sitio público (/)
    admin/login/page.tsx    # Login Supabase Auth
    admin/(panel)/...       # Dashboard y CRUDs protegidos
  components/
    ui/                     # shadcn/ui (no editar a mano salvo necesidad)
    site/                   # Secciones del sitio público
    admin/                  # Formularios, tablas, uploader del panel
  lib/
    supabase/client.ts      # Cliente navegador (Client Components)
    supabase/server.ts      # Cliente servidor (Server Components / Actions)
    supabase/proxy.ts       # Refresco de sesión + protección /admin
    supabase/public.ts      # Cliente anon sin cookies (lecturas públicas cacheables)
    types.ts                # Tipos de las tablas
    queries.ts              # Lecturas públicas con "use cache" + cacheTag por tabla
    fallback-data.ts        # Datos de ejemplo: sin Supabase, o en desarrollo si la tabla está vacía
    site-config.ts          # Dirección, teléfono, WhatsApp, horarios (editar aquí)
    service-icons.ts        # Iconos lucide permitidos para servicios médicos
  proxy.ts                  # Protege /admin/* (redirige a /admin/login)
supabase/schema.sql         # Tablas, RLS, triggers y bucket `media`
```

## Base de datos (ver `supabase/schema.sql`)

Tablas: `promotions`, `medications`, `medical_services`, `announcements`.
Columnas comunes: `id uuid`, `created_at`, `updated_at` (trigger), `is_active`, `image_url`, `sort_order`.

- `is_active` significa: Activa (promociones), Visible (medicamentos/servicios), Publicado (avisos).
- **RLS:** `anon` solo lee filas con `is_active = true` (y vigentes en promociones);
  `authenticated` lee todo y puede `INSERT/UPDATE/DELETE`.
- **Storage:** bucket `media` público para lectura; subir/actualizar/borrar solo `authenticated`.
  Rutas: `media/<tabla>/<uuid>.<ext>`. Al borrar un registro o reemplazar su imagen,
  borrar también el archivo anterior (evitar huérfanos).

## Panel admin (`src/app/admin`, `src/lib/admin`, `src/components/admin`)

- Rutas: `/admin/login`, `/admin` (resumen), `/admin/{promociones,medicamentos,servicios,avisos}`.
- `lib/admin/resources.ts` describe cada tabla (etiquetas, campos del formulario); `schemas.ts` valida
  con **zod** en el servidor. Para añadir un campo: columna en `schema.sql` + tipo en `types.ts` +
  campo en `resources.ts` + regla en `schemas.ts`.
- `lib/admin/actions.ts` (Server Actions): `saveRecord`, `setActive`, `deleteRecord`, `discardUpload`.
  Cada una llama `requireUser()` y, tras mutar, `updateTag(CACHE_TAGS[tabla])` para que el sitio
  público se actualice al instante.
- Imágenes: el navegador las redimensiona (máx. 1600 px, WebP) y las sube directo a Storage
  (`lib/admin/image-upload.ts`) al pulsar Guardar; así se evita el límite de 4.5 MB de Vercel.
  El servidor borra la imagen anterior al reemplazar/quitar, la del registro al eliminarlo, y la
  recién subida si el guardado falla.
- Formatos admitidos: JPG, PNG, WebP, AVIF y GIF (`ACCEPTED_IMAGE_TYPES`, igual que el bucket).
  HEIC, SVG, BMP, TIFF y archivos que el navegador no puede leer se rechazan al elegirlos con un
  mensaje claro. GIF se sube sin optimizar (máx. 5 MB). Promociones y avisos se recortan a 16:9
  en el sitio: la vista previa muestra ese recorte y avisa si la imagen es vertical.
- Cerrar sesión usa `signOut({ scope: "local" })`: solo cierra el dispositivo actual.
- Con `cacheComponents`, todo lo que lee la sesión va dentro de `<Suspense>` (el layout del panel
  envuelve `children` y `UserMenu`).

## Identidad visual

Clínico, moderno, limpio, confiable. **Mobile-first**, 100% responsivo.

| Uso | Color |
| --- | --- |
| Fondos | `#FFFFFF`, `#F4F8FB`, `#F8FAFC` |
| Primarios (azules claros) | `#E0F2FE` (sky-100), `#BAE6FD` (sky-200), `#38BDF8` (sky-400), `#0284C7` (sky-600) |
| Acento azul marino | `#0F172A` / `#1E3A5F` (`navy`) |

- Botones principales, badges, bordes suaves y tarjetas destacadas → azules claros (`primary` = `#0284C7`).
- Azul marino **solo** en: títulos principales, navbar/footer y CTA clave. No saturar.
- Tokens disponibles en Tailwind: `bg-navy`, `text-navy`, `bg-navy-soft`, `bg-surface` (#F4F8FB),
  además de la escala `sky-*` nativa de Tailwind.

## Convenciones

- Textos de la UI en **español (México)**; código, nombres de variables y commits en inglés.
- Precios en MXN, formateados con `Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" })`.
- Server Components por defecto; `"use client"` solo donde haya interacción.
- `cacheComponents` está activo: la home es estática y se revalida cada hora. Tras cada mutación
  del admin llamar `revalidateTag(CACHE_TAGS.<tabla>, "max")` (de `lib/queries.ts`).
  No usar `new Date()` en Server Components fuera de `"use cache"`.
- Mutaciones del admin con **Server Actions** usando el cliente de `lib/supabase/server.ts`
  (la RLS es la barrera real de seguridad; `proxy.ts` es solo una verificación optimista).
- Nunca usar la `service_role` key en el cliente. Nunca commitear credenciales.

## Entorno

`.env.local` (ignorado por Git), ver `.env.example`:

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — usadas por la app.
- `DATABASE_URL` — solo para aplicar `supabase/schema.sql` con `npm run db:schema`.

## Comandos

- `npm run dev` — desarrollo
- `npm run build` — debe compilar sin errores de TypeScript al terminar cada fase
- `npm run lint`
- `npm run db:schema` — aplica `supabase/schema.sql` usando `DATABASE_URL`
