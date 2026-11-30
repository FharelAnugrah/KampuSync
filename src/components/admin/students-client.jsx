"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { SearchInput, useDebouncedValue } from "@/components/ui/search-input";
import { ConfirmDialog, Modal } from "@/components/ui/dialog";
import { Table, TableActionsCell, TableBody, TableCell, TableColGroup, TableHead, TableHeader, TableMobileCard, TableMobileList, TablePagination, TableRow, TableToolbar, TableTwoLineCell } from "@/components/ui/table";
import { EmptyState, FeedbackAlert, StatusBadge } from "@/components/ui/feedback";
export function StudentsClient({ initialItems, initialTotal = initialItems.length, pageSize = 20, programs, lecturers, }) {
    const router = useRouter();
    const [remoteData, setRemoteData] = React.useState(null);
    const [page, setPage] = React.useState(1);
    const [search, setSearch] = React.useState("");
    const debouncedSearch = useDebouncedValue(search, 350);
    const [programFilter, setProgramFilter] = React.useState("");
    const [searching, setSearching] = React.useState(false);
    const requestSeqRef = React.useRef(0);
    const [createOpen, setCreateOpen] = React.useState(false);
    const [editTarget, setEditTarget] = React.useState(null);
    const [archiveTarget, setArchiveTarget] = React.useState(null);
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("Kampusync123!");
    const [nim, setNim] = React.useState("");
    const [fullName, setFullName] = React.useState("");
    const [studyProgramId, setStudyProgramId] = React.useState(programs[0]?.id ?? "");
    const [advisorLecturerId, setAdvisorLecturerId] = React.useState("");
    const [entryYear, setEntryYear] = React.useState("2026");
    const [phone, setPhone] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [feedback, setFeedback] = React.useState(null);

    const isDefaultView = !debouncedSearch && !programFilter && page === 1;
    const items = isDefaultView || !remoteData ? initialItems : remoteData.items;
    const total = isDefaultView || !remoteData ? initialTotal : remoteData.total;

    const fetchStudents = React.useCallback(async (queryText, programId, targetPage, signal) => {
        const seq = ++requestSeqRef.current;
        await Promise.resolve();
        if (signal?.aborted || seq !== requestSeqRef.current) {
            return;
        }
        setSearching(true);
        try {
            const params = new URLSearchParams({
                page: String(targetPage),
                pageSize: String(pageSize),
            });
            if (queryText.trim()) {
                params.set("search", queryText.trim());
            }
            if (programId) {
                params.set("studyProgramId", programId);
            }
            const res = await fetch(`/api/admin/students?${params.toString()}`, { signal });
            const json = await res.json();
            if (!res.ok || !json.ok) {
                throw new Error(json.error ?? "Gagal memuat data mahasiswa.");
            }
            if (seq === requestSeqRef.current) {
                setRemoteData({ items: json.data.items, total: json.data.total });
            }
        }
        catch (err) {
            if (err?.name !== "AbortError" && seq === requestSeqRef.current) {
                setFeedback({ type: "error", message: err.message });
            }
        }
        finally {
            if (seq === requestSeqRef.current) {
                setSearching(false);
            }
        }
    }, [pageSize]);

    React.useEffect(() => {
        if (isDefaultView) {
            return;
        }
        const controller = new AbortController();
        const timer = setTimeout(() => {
            void fetchStudents(debouncedSearch, programFilter, page, controller.signal);
        }, 0);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [isDefaultView, debouncedSearch, programFilter, page, fetchStudents]);

    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    async function handleSave(e) {
        e.preventDefault();
        setLoading(true);
        setFeedback(null);
        try {
            if (editTarget) {
                await apiFetch(`/api/admin/students/${editTarget.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({
                        fullName,
                        studyProgramId,
                        advisorLecturerId: advisorLecturerId || null,
                        phone: phone || null,
                    }),
                });
                setFeedback({ type: "success", message: "Data mahasiswa diperbarui." });
                setEditTarget(null);
            }
            else {
                await apiFetch("/api/admin/students", {
                    method: "POST",
                    body: JSON.stringify({
                        email,
                        password,
                        nim,
                        fullName,
                        studyProgramId,
                        advisorLecturerId: advisorLecturerId || null,
                        entryYear: Number(entryYear),
                        phone: phone || null,
                    }),
                });
                setFeedback({ type: "success", message: "Akun & profil mahasiswa berhasil dibuat." });
                setCreateOpen(false);
            }
            router.refresh();
            void fetchStudents(debouncedSearch, programFilter, page);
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
            const nextStatus = archiveTarget.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
            await apiFetch(`/api/admin/students/${archiveTarget.id}`, {
                method: "PATCH",
                body: JSON.stringify({ status: nextStatus }),
            });
            const statusLabel = nextStatus === "ACTIVE" ? "Aktif" : "Nonaktif";
            setFeedback({
                type: "success",
                message: `Status akun dan profil ${archiveTarget.full_name} diubah menjadi ${statusLabel}.`,
            });
            setArchiveTarget(null);
            router.refresh();
            void fetchStudents(debouncedSearch, programFilter, page);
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
            setNim("");
            setFullName("");
            setStudyProgramId(programs[0]?.id ?? "");
            setAdvisorLecturerId("");
            setEntryYear("2026");
            setPhone("");
            setCreateOpen(true);
          }}>
            <Plus className="h-4 w-4"/>
            Registrasi Mahasiswa
          </Button>
        }
      >
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          onClear={() => {
            setSearch("");
            setPage(1);
          }}
          loading={searching}
          placeholder="Cari NIM, nama, atau email..."
          className="w-full sm:max-w-xs"
        />
        <Select aria-label="Filter program studi" value={programFilter} onChange={(e) => {
          setProgramFilter(e.target.value);
          setPage(1);
        }} className="w-full sm:w-56">
          <option value="">Semua Program Studi</option>
          {programs.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
        </Select>
      </TableToolbar>

      {items.length === 0 ? (<EmptyState title="Mahasiswa tidak ditemukan" description={search || programFilter
                ? "Tidak ada data mahasiswa yang sesuai dengan kata kunci atau filter saat ini."
                : "Daftarkan mahasiswa baru untuk memulai pengelolaan akademik."} action={search || programFilter ? (<Button variant="outline" size="sm" onClick={() => {
                    setSearch("");
                    setProgramFilter("");
                    setPage(1);
                }}>
              Reset Pencarian
            </Button>) : null}/>) : (<Card>
          <TableMobileList>
            {items.map((s) => (
              <TableMobileCard
                key={s.id}
                title={s.full_name}
                subtitle={`${s.nim} • ${s.email}`}
                badge={<StatusBadge status={s.status}/>}
                meta={
                  <>
                    <p>{s.study_program_name} (Angkatan {s.entry_year})</p>
                    <p>Dosen Wali: {s.advisor_name ?? "Belum ditetapkan"}</p>
                  </>
                }
                actions={
                  <>
                    <Button size="sm" variant="outline" onClick={() => {
                      setEditTarget(s);
                      setFullName(s.full_name);
                      setStudyProgramId(s.study_program_id);
                      setAdvisorLecturerId(s.advisor_lecturer_id ?? "");
                      setPhone(s.phone ?? "");
                    }}>
                      Ubah
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(s)}>
                      {s.status === "ACTIVE" ? "Nonaktifkan" : "Aktifkan"}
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
                  { className: "w-[14%] xl:w-[13%]" },
                  { className: "w-[21%] xl:w-[22%]" },
                  { className: "hidden md:table-column md:w-[18%] xl:w-[19%]" },
                  { className: "hidden lg:table-column lg:w-[15%] xl:w-[17%]" },
                  { className: "w-[11%] xl:w-[10%]" },
                  { className: "w-[21%] xl:w-[19%]" },
                ]}
              />
              <TableHeader>
                <TableRow>
                  <TableHead>NIM</TableHead>
                  <TableHead>Mahasiswa</TableHead>
                  <TableHead className="hidden md:table-cell">Program Studi</TableHead>
                  <TableHead className="hidden lg:table-cell">Dosen Wali</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((s) => (<TableRow key={s.id}>
                    <TableCell className="whitespace-nowrap font-semibold tabular-nums">{s.nim}</TableCell>
                    <TableCell>
                      <TableTwoLineCell
                        primary={s.full_name}
                        secondary={s.email}
                      />
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <TableTwoLineCell
                        primary={s.study_program_name}
                        secondary={`Angkatan ${s.entry_year}`}
                        secondaryClassName="tabular-nums"
                      />
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {s.advisor_name ? (
                        <span className="line-clamp-2 leading-snug text-[#172033]" title={s.advisor_name}>
                          {s.advisor_name}
                        </span>
                      ) : (
                        <span className="text-xs text-[#64748B]">Belum ditetapkan</span>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap"><StatusBadge status={s.status}/></TableCell>
                    <TableActionsCell>
                      <Button size="sm" variant="outline" onClick={() => {
                        setEditTarget(s);
                        setFullName(s.full_name);
                        setStudyProgramId(s.study_program_id);
                        setAdvisorLecturerId(s.advisor_lecturer_id ?? "");
                        setPhone(s.phone ?? "");
                      }}>
                        Ubah
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(s)}>
                        {s.status === "ACTIVE" ? "Nonaktifkan" : "Aktifkan"}
                      </Button>
                    </TableActionsCell>
                  </TableRow>))}
              </TableBody>
            </Table>
          </div>
          <TablePagination
            showingCount={items.length}
            totalCount={total}
            itemLabel="mahasiswa"
            page={page}
            totalPages={totalPages}
            disabled={searching}
            onPrev={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
          />
        </Card>)}

      <Modal open={createOpen || Boolean(editTarget)} onClose={() => {
            setCreateOpen(false);
            setEditTarget(null);
        }} title={editTarget ? `Ubah Mahasiswa (${editTarget.nim})` : "Registrasi Mahasiswa Baru"}>
        <form onSubmit={handleSave} className="space-y-4">
          {!editTarget ? (<>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="stu-nim" required>NIM</Label>
                  <Input id="stu-nim" value={nim} onChange={(e) => setNim(e.target.value)} required/>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="stu-year" required>Tahun Masuk</Label>
                  <Input id="stu-year" type="number" value={entryYear} onChange={(e) => setEntryYear(e.target.value)} required/>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="stu-email" required>Email</Label>
                  <Input id="stu-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required/>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="stu-pw" required>Password Awal</Label>
                  <Input id="stu-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required/>
                </div>
              </div>
            </>) : null}

          <div className="space-y-1.5">
            <Label htmlFor="stu-name" required>Nama Lengkap</Label>
            <Input id="stu-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required/>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="stu-prodi" required>Program Studi</Label>
              <Select id="stu-prodi" value={studyProgramId} onChange={(e) => setStudyProgramId(e.target.value)}>
                {programs.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="stu-adv">Dosen Wali</Label>
              <Select id="stu-adv" value={advisorLecturerId} onChange={(e) => setAdvisorLecturerId(e.target.value)}>
                <option value="">Belum ditentukan</option>
                {lecturers.map((l) => (<option key={l.id} value={l.id}>{l.full_name}</option>))}
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="stu-phone">Nomor Telepon</Label>
            <Input id="stu-phone" value={phone} onChange={(e) => setPhone(e.target.value)}/>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { setCreateOpen(false); setEditTarget(null); }}>Batal</Button>
            <Button type="submit" disabled={loading}>{loading ? "Menyimpan..." : "Simpan"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(archiveTarget)} onClose={() => setArchiveTarget(null)} onConfirm={handleToggleStatus} loading={loading} destructive={archiveTarget?.status === "ACTIVE"} title={archiveTarget?.status === "ACTIVE" ? "Nonaktifkan Mahasiswa?" : "Aktifkan Mahasiswa?"} description={`Riwayat KRS, presensi, dan nilai ${archiveTarget?.full_name} tetap disimpan. Lanjutkan?`}/>
    </div>);
}
