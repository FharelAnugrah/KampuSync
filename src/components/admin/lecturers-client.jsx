"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { SearchInput, useDebouncedValue } from "@/components/ui/search-input";
import { ConfirmDialog, Modal } from "@/components/ui/dialog";
import { Table, TableActionsCell, TableBody, TableCell, TableColGroup, TableHead, TableHeader, TableMobileCard, TableMobileList, TableRow, TableToolbar, TableTwoLineCell } from "@/components/ui/table";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { EmptyState, FeedbackAlert, StatusBadge } from "@/components/ui/feedback";
export function LecturersClient({ initialItems }) {
    const router = useRouter();
    const [search, setSearch] = React.useState("");
    const debouncedSearch = useDebouncedValue(search, 350);
    const [createOpen, setCreateOpen] = React.useState(false);
    const [editTarget, setEditTarget] = React.useState(null);
    const [archiveTarget, setArchiveTarget] = React.useState(null);
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("Kampusync123!");
    const [nidn, setNidn] = React.useState("");
    const [fullName, setFullName] = React.useState("");
    const [phone, setPhone] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [feedback, setFeedback] = React.useState(null);
    const filtered = React.useMemo(() => {
        const q = debouncedSearch.trim().toLowerCase();
        if (!q)
            return initialItems;
        return initialItems.filter((l) => (l.nidn ?? "").toLowerCase().includes(q) ||
            l.full_name.toLowerCase().includes(q) ||
            l.email.toLowerCase().includes(q));
    }, [initialItems, debouncedSearch]);
    const pagination = usePagination(filtered, 10);
    async function handleSave(e) {
        e.preventDefault();
        setLoading(true);
        setFeedback(null);
        try {
            if (editTarget) {
                await apiFetch(`/api/admin/lecturers/${editTarget.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ nidn: nidn || null, fullName, phone: phone || null }),
                });
                setFeedback({ type: "success", message: "Data dosen diperbarui." });
                setEditTarget(null);
            }
            else {
                await apiFetch("/api/admin/lecturers", {
                    method: "POST",
                    body: JSON.stringify({ email, password, nidn: nidn || null, fullName, phone: phone || null }),
                });
                setFeedback({ type: "success", message: "Akun & profil dosen dibuat." });
                setCreateOpen(false);
            }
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
            const next = archiveTarget.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
            await apiFetch(`/api/admin/lecturers/${archiveTarget.id}`, {
                method: "PATCH",
                body: JSON.stringify({ status: next }),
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
            setEditTarget(null);
            setEmail("");
            setPassword("Kampusync123!");
            setNidn("");
            setFullName("");
            setPhone("");
            setCreateOpen(true);
          }}>
            <Plus className="h-4 w-4"/>
            Tambah Dosen
          </Button>
        }
      >
        <SearchInput value={search} onChange={(val) => {
            setSearch(val);
            pagination.resetPage();
        }} placeholder="Cari NIDN, nama, atau email..." className="w-full sm:max-w-xs"/>
      </TableToolbar>

      {filtered.length === 0 ? (<EmptyState title={search ? "Dosen tidak ditemukan" : "Belum ada data dosen"} description={search ? `Tidak ada dosen yang cocok dengan "${search}".` : "Tambahkan dosen untuk pengampuan kelas dan perwalian."} action={search ? (<Button variant="outline" size="sm" onClick={() => setSearch("")}>Reset Pencarian</Button>) : null}/>) : (<Card>
          <TableMobileList>
            {pagination.pagedItems.map((l) => (
              <TableMobileCard
                key={l.id}
                title={l.full_name}
                subtitle={`${l.nidn ?? "NIDN belum diisi"} • ${l.email}`}
                badge={<StatusBadge status={l.status}/>}
                meta={<p>Bimbingan: {l.advisee_count} mahasiswa</p>}
                actions={
                  <>
                    <Button size="sm" variant="outline" onClick={() => {
                      setEditTarget(l);
                      setNidn(l.nidn ?? "");
                      setFullName(l.full_name);
                      setPhone(l.phone ?? "");
                    }}>
                      Ubah
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(l)}>
                      {l.status === "ACTIVE" ? "Nonaktifkan" : "Aktifkan"}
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
                  { className: "w-[15%] xl:w-[14%]" },
                  { className: "w-[35%]" },
                  { className: "hidden md:table-column md:w-[17%] xl:w-[18%]" },
                  { className: "w-[12%]" },
                  { className: "w-[21%]" },
                ]}
              />
              <TableHeader>
                <TableRow>
                  <TableHead>NIDN</TableHead>
                  <TableHead>Dosen</TableHead>
                  <TableHead className="hidden md:table-cell">Bimbingan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagination.pagedItems.map((l) => (<TableRow key={l.id}>
                    <TableCell className="whitespace-nowrap font-semibold tabular-nums">
                      {l.nidn ?? <span className="text-xs font-normal text-[#64748B]">Belum diisi</span>}
                    </TableCell>
                    <TableCell>
                      <TableTwoLineCell
                        primary={l.full_name}
                        secondary={l.email}
                      />
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap tabular-nums text-[#475569] md:table-cell">
                      {l.advisee_count} mahasiswa
                    </TableCell>
                    <TableCell className="whitespace-nowrap"><StatusBadge status={l.status}/></TableCell>
                    <TableActionsCell>
                      <Button size="sm" variant="outline" onClick={() => {
                        setEditTarget(l);
                        setNidn(l.nidn ?? "");
                        setFullName(l.full_name);
                        setPhone(l.phone ?? "");
                      }}>
                        Ubah
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(l)}>
                        {l.status === "ACTIVE" ? "Nonaktifkan" : "Aktifkan"}
                      </Button>
                    </TableActionsCell>
                  </TableRow>))}
              </TableBody>
            </Table>
          </div>
          <PaginationControls pagination={pagination} itemLabel="dosen"/>
        </Card>)}

      <Modal open={createOpen || Boolean(editTarget)} onClose={() => {
            setCreateOpen(false);
            setEditTarget(null);
        }} title={editTarget ? "Ubah Data Dosen" : "Tambah Dosen Baru"}>
        <form onSubmit={handleSave} className="space-y-4">
          {!editTarget ? (<div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="lec-email" required>Email</Label>
                <Input id="lec-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required/>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lec-pw" required>Password Awal</Label>
                <Input id="lec-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required/>
              </div>
            </div>) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="lec-nidn">NIDN</Label>
              <Input id="lec-nidn" value={nidn} onChange={(e) => setNidn(e.target.value)}/>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lec-phone">Telepon</Label>
              <Input id="lec-phone" value={phone} onChange={(e) => setPhone(e.target.value)}/>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lec-name" required>Nama Lengkap & Gelar</Label>
            <Input id="lec-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required/>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { setCreateOpen(false); setEditTarget(null); }}>Batal</Button>
            <Button type="submit" disabled={loading}>{loading ? "Menyimpan..." : "Simpan"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(archiveTarget)} onClose={() => setArchiveTarget(null)} onConfirm={handleToggleStatus} loading={loading} destructive={archiveTarget?.status === "ACTIVE"} title={archiveTarget?.status === "ACTIVE" ? "Nonaktifkan Dosen?" : "Aktifkan Dosen?"} description={`Riwayat pengajaran ${archiveTarget?.full_name} tetap terjaga. Lanjutkan?`}/>
    </div>);
}
