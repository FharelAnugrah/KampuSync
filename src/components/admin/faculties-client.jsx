"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { SearchInput, useDebouncedValue } from "@/components/ui/search-input";
import { Modal, ConfirmDialog } from "@/components/ui/dialog";
import { Table, TableActionsCell, TableBody, TableCell, TableColGroup, TableHead, TableHeader, TableMobileCard, TableMobileList, TableRow, TableToolbar, TableTwoLineCell } from "@/components/ui/table";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { EmptyState, FeedbackAlert, StatusBadge } from "@/components/ui/feedback";
export function FacultiesClient({ initialItems }) {
    const router = useRouter();
    const [search, setSearch] = React.useState("");
    const debouncedSearch = useDebouncedValue(search, 350);
    const [createOpen, setCreateOpen] = React.useState(false);
    const [editTarget, setEditTarget] = React.useState(null);
    const [archiveTarget, setArchiveTarget] = React.useState(null);
    const [code, setCode] = React.useState("");
    const [name, setName] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [feedback, setFeedback] = React.useState(null);
    const filtered = React.useMemo(() => {
        const q = debouncedSearch.trim().toLowerCase();
        if (!q)
            return initialItems;
        return initialItems.filter((f) => f.code.toLowerCase().includes(q) || f.name.toLowerCase().includes(q));
    }, [initialItems, debouncedSearch]);
    const pagination = usePagination(filtered, 10);
    async function handleSave(e) {
        e.preventDefault();
        setLoading(true);
        setFeedback(null);
        try {
            if (editTarget) {
                await apiFetch(`/api/admin/faculties/${editTarget.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ code, name }),
                });
                setFeedback({ type: "success", message: "Data fakultas diperbarui." });
                setEditTarget(null);
            }
            else {
                await apiFetch("/api/admin/faculties", {
                    method: "POST",
                    body: JSON.stringify({ code, name }),
                });
                setFeedback({ type: "success", message: "Fakultas baru berhasil ditambahkan." });
                setCreateOpen(false);
            }
            setCode("");
            setName("");
            router.refresh();
        }
        catch (err) {
            setFeedback({ type: "error", message: err.message });
        }
        finally {
            setLoading(false);
        }
    }
    async function handleToggleStatus() {
        if (!archiveTarget)
            return;
        setLoading(true);
        try {
            const nextStatus = archiveTarget.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE";
            await apiFetch(`/api/admin/faculties/${archiveTarget.id}`, {
                method: "PATCH",
                body: JSON.stringify({ status: nextStatus }),
            });
            const statusLabel = nextStatus === "ACTIVE" ? "Aktif" : "Diarsipkan";
            setFeedback({
                type: "success",
                message: `Status fakultas ${archiveTarget.name} diubah menjadi ${statusLabel}.`,
            });
            setArchiveTarget(null);
            router.refresh();
        }
        catch (err) {
            setFeedback({ type: "error", message: err.message });
        }
        finally {
            setLoading(false);
        }
    }
    return (<div className="space-y-4">
      {feedback ? <FeedbackAlert type={feedback.type} message={feedback.message}/> : null}

      <TableToolbar
        action={
          <Button onClick={() => {
            setCode("");
            setName("");
            setEditTarget(null);
            setCreateOpen(true);
          }}>
            <Plus className="h-4 w-4"/>
            Tambah Fakultas
          </Button>
        }
      >
        <SearchInput value={search} onChange={(val) => {
            setSearch(val);
            pagination.resetPage();
        }} placeholder="Cari kode atau nama fakultas..." className="w-full sm:max-w-xs"/>
      </TableToolbar>

      {filtered.length === 0 ? (<EmptyState title={search ? "Fakultas tidak ditemukan" : "Belum ada data fakultas"} description={search ? `Tidak ada fakultas yang cocok dengan "${search}".` : "Tambahkan fakultas terlebih dahulu sebelum membuat program studi."} action={search ? (<Button variant="outline" size="sm" onClick={() => setSearch("")}>Reset Pencarian</Button>) : null}/>) : (<Card>
          <TableMobileList>
            {pagination.pagedItems.map((f) => (
              <TableMobileCard
                key={f.id}
                title={f.name}
                subtitle={`Kode ${f.code} • ${f.program_count} program studi`}
                badge={<StatusBadge status={f.status}/>}
                actions={
                  <>
                    <Button size="sm" variant="outline" onClick={() => {
                      setEditTarget(f);
                      setCode(f.code);
                      setName(f.name);
                    }}>
                      Ubah
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(f)}>
                      {f.status === "ACTIVE" ? "Arsipkan" : "Aktifkan"}
                    </Button>
                  </>
                }
              />
            ))}
          </TableMobileList>
          <div className="hidden sm:block">
            <Table fixed>
              <TableColGroup
                columns={[
                  { className: "w-[13%]" },
                  { className: "w-[40%] xl:w-[42%]" },
                  { className: "w-[12%]" },
                  { className: "w-[13%]" },
                  { className: "w-[22%] xl:w-[20%]" },
                ]}
              />
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead>Nama Fakultas</TableHead>
                  <TableHead>Prodi</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagination.pagedItems.map((f) => (<TableRow key={f.id}>
                    <TableCell className="whitespace-nowrap font-semibold text-[#172033]">{f.code}</TableCell>
                    <TableCell>
                      <TableTwoLineCell primary={f.name}/>
                    </TableCell>
                    <TableCell className="tabular-nums text-[#475569]">{f.program_count}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      <StatusBadge status={f.status}/>
                    </TableCell>
                    <TableActionsCell>
                      <Button size="sm" variant="outline" onClick={() => {
                        setEditTarget(f);
                        setCode(f.code);
                        setName(f.name);
                      }}>
                        Ubah
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(f)}>
                        {f.status === "ACTIVE" ? "Arsipkan" : "Aktifkan"}
                      </Button>
                    </TableActionsCell>
                  </TableRow>))}
              </TableBody>
            </Table>
          </div>
          <PaginationControls pagination={pagination} itemLabel="fakultas"/>
        </Card>)}

      <Modal open={createOpen || Boolean(editTarget)} onClose={() => {
            setCreateOpen(false);
            setEditTarget(null);
        }} title={editTarget ? "Ubah Fakultas" : "Tambah Fakultas"}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="fac-code" required>Kode Fakultas</Label>
            <Input id="fac-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="FTI" required/>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="fac-name" required>Nama Fakultas</Label>
            <Input id="fac-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Fakultas Teknologi Informasi" required/>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => {
            setCreateOpen(false);
            setEditTarget(null);
        }}>
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(archiveTarget)} onClose={() => setArchiveTarget(null)} onConfirm={handleToggleStatus} loading={loading} destructive={archiveTarget?.status === "ACTIVE"} title={archiveTarget?.status === "ACTIVE" ? "Arsipkan Fakultas?" : "Aktifkan Fakultas?"} description={`Riwayat akademik tetap dipertahankan. Ubah status "${archiveTarget?.name}"?`} confirmLabel={archiveTarget?.status === "ACTIVE" ? "Arsipkan" : "Aktifkan"}/>
    </div>);
}
