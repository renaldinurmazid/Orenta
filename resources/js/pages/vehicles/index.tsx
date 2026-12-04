import { Head, Link, router, usePage } from "@inertiajs/react";
import { Car, Pencil, Plus, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/native-select";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/pagination";
import { MediaCell, ValueCell } from "@/components/table-cells";
import { Input } from "@/components/ui/input";
import { rupiah } from "@/lib/format";
import { create, edit, index } from "@/routes/vehicles";
import type { MerchantShared, Paginated, Vehicle } from "@/types/domain";
import { fuelLabel, transmissionLabel } from "@/types/domain";
import { dashboard } from "@/routes";

type Filters = {
  q: string;
  status: string;
  category: string;
  transmission: string;
  fuel_type: string;
};

type Props = {
  vehicles: Paginated<Vehicle>;
  total: number;
  categories: string[];
  filters: Filters;
};

export default function VehiclesIndex({
  vehicles,
  total,
  categories,
  filters,
}: Props) {
  const { merchant } = usePage<{ merchant: MerchantShared }>().props;
  const [search, setSearch] = useState(filters.q);
  const first = useRef(true);

  const apply = (next: Partial<Filters>) => {
    const merged = { ...filters, ...next };
    const query = Object.fromEntries(
      Object.entries(merged).filter(([, value]) => value !== ""),
    );

    router.get(index.url(), query, {
      preserveState: true,
      preserveScroll: true,
      replace: true,
      only: ["vehicles", "filters"],
    });
  };

  // Debounce typing so the list is not re-queried on every keystroke.
  useEffect(() => {
    if (first.current) {
      first.current = false;

      return;
    }

    const timer = setTimeout(() => apply({ q: search.trim() }), 300);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const filtered =
    filters.q !== "" ||
    filters.status !== "" ||
    filters.category !== "" ||
    filters.transmission !== "" ||
    filters.fuel_type !== "";

  const reset = () => {
    setSearch("");
    router.get(
      index.url(),
      {},
      {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        only: ["vehicles", "filters"],
      },
    );
  };

  return (
    <>
      <Head title="Produk" />
      <div className="flex flex-1 flex-col gap-4">
        <div>
          <h1 className="text-xl font-semibold">Produk</h1>
          <p className="text-sm text-slate-500">
            Kelola daftar unit kendaraan, harga sewa, dan statusnya.
          </p>
        </div>
        <div className="panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
            <h1 className="font-semibold">Produk</h1>
            {merchant.can_manage && (
              <Button asChild size="lg">
                <Link href={create()}>
                  <Plus /> Tambah unit
                </Link>
              </Button>
            )}
          </div>

          {(total > 0 || filtered) && (
            <div className="grid gap-2 border-b px-5 py-3 sm:grid-cols-2 lg:grid-cols-6">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama, merek, atau plat nomor"
                  aria-label="Cari unit"
                  className="pl-9"
                />
              </div>
              <NativeSelect
                aria-label="Status"
                value={filters.status}
                onChange={(e) => apply({ status: e.target.value })}
              >
                <option value="">Semua status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </NativeSelect>
              <NativeSelect
                aria-label="Kategori"
                value={filters.category}
                onChange={(e) => apply({ category: e.target.value })}
              >
                <option value="">Semua kategori</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                aria-label="Transmisi"
                value={filters.transmission}
                onChange={(e) => apply({ transmission: e.target.value })}
              >
                <option value="">Semua transmisi</option>
                {Object.entries(transmissionLabel).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
              <NativeSelect
                aria-label="Bahan bakar"
                value={filters.fuel_type}
                onChange={(e) => apply({ fuel_type: e.target.value })}
              >
                <option value="">Semua bahan bakar</option>
                {Object.entries(fuelLabel).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
            </div>
          )}

          {vehicles.data.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground">
              {filtered ? (
                <>
                  Tidak ada unit yang cocok dengan pencarian atau filter.{" "}
                  <button
                    type="button"
                    onClick={reset}
                    className="text-foreground underline underline-offset-4"
                  >
                    Reset filter
                  </button>
                </>
              ) : (
                "Belum ada unit. Tambahkan unit pertama agar muncul di portal booking."
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="responsive-table w-full text-sm">
                <thead className="sr-only">
                  <tr>
                    <th>Unit</th>
                    <th>Kategori</th>
                    <th>Spesifikasi</th>
                    <th>Harga</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {vehicles.data.map((v) => (
                    <tr key={v.id} className="hover:bg-muted/30">
                      <td className="px-5 py-4">
                        <MediaCell
                          src={v.photo}
                          alt={v.name}
                          placeholder={<Car className="size-5" />}
                          title={v.name}
                          caption={v.registration_number}
                        />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <ValueCell
                          value={v.category ?? "-"}
                          caption="Kategori"
                        />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <ValueCell
                          value={`${v.seats} kursi`}
                          caption={`${transmissionLabel[v.transmission]} · ${fuelLabel[v.fuel_type]}`}
                        />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <ValueCell
                          value={rupiah(v.price_per_day)}
                          caption="Per hari"
                        />
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          variant={
                            v.status === "active" ? "secondary" : "outline"
                          }
                        >
                          {v.status === "active" ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {merchant.can_manage && (
                          <Button
                            asChild
                            size="icon"
                            variant="secondary"
                            className="size-9"
                          >
                            <Link
                              href={edit(v.id)}
                              aria-label={`Ubah ${v.name}`}
                            >
                              <Pencil />
                            </Link>
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {vehicles.data.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 text-sm text-muted-foreground">
              <p>
                Menampilkan{" "}
                <span className="font-semibold text-foreground">
                  {vehicles.data.length}
                </span>{" "}
                dari{" "}
                <span className="font-semibold text-foreground">
                  {vehicles.total}
                </span>{" "}
                hasil
              </p>
              <Pagination page={vehicles} className="justify-end" />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

VehiclesIndex.layout = {
  breadcrumbs: [
    { title: "Dashboard", href: dashboard() },
    { title: "Produk", href: index() },
  ],
};
