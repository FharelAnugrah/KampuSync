"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select, Textarea } from "@/components/ui/form-controls";
import { SearchInput, useDebouncedValue } from "@/components/ui/search-input";
import { ConfirmDialog, Modal } from "@/components/ui/dialog";
import { Table, TableActionsCell, TableBody, TableCell, TableColGroup, TableHead, TableHeader, TableMobileCard, TableMobileList, TableRow, TableToolbar, TableTwoLineCell } from "@/components/ui/table";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { EmptyState, FeedbackAlert, StatusBadge } from "@/components/ui/feedback";
export function CoursesClient({ initialItems, programs, }) {
    const router = useRouter();
    const [search, setSearch] = React.useState("");
    const debouncedSearch = useDebouncedValue(search, 350);
    const [open, setOpen] = React.useState(false);
    const [editTarget, setEditTarget] = React.useState(null);
    const [archiveTarget, setArchiveTarget] = React.useState(null);
    const [studyProgramId, setStudyProgramId] = React.useState(programs[0]?.id ?? "");
    const [code, setCode] = React.useState("");
    const [name, setName] = React.useState("");
    const [credits, setCredits] = React.useState("3");
    const [recommendedSemester, setRecommendedSemester] = React.useState("1");
    const [description, setDescription] = React.useState("");
    const [prerequisiteIds, setPrerequisiteIds] = React.useState([]);
    const [loading, setLoading] = React.useState(false);
    const [feedback, setFeedback] = React.useState(null);
    const filtered = React.useMemo(() => {
        const q = debouncedSearch.trim().toLowerCase();
        if (!q)
            return initialItems;
        return initialItems.filter((c) => c.code.toLowerCase().includes(q) ||
            c.name.toLowerCase().includes(q) ||
            c.study_program_name.toLowerCase().includes(q));
    }, [initialItems, debouncedSearch]);
    const pagination = usePagination(filtered, 10);
    function togglePrereq(id) {
        setPrerequisiteIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    }
    async function handleSave(e) {
        e.preventDefault();
        setLoading(true);
        setFeedback(null);
        try {
            if (editTarget) {
                await apiFetch(`/api/admin/courses/${editTarget.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({
                        name,
                        credits: Number(credits),
                        recommendedSemester: recommendedSemester ? Number(recommendedSemester) : null,
                        description: description || null,
                        prerequisiteIds,
                    }),
                });
                setFeedback({ type: "success", message: "Mata kuliah diperbarui." });
                setEditTarget(null);
            }
            else {
                await apiFetch("/api/admin/courses", {
                    method: "POST",
                    body: JSON.stringify({
                        studyProgramId,
                        code,
                        name,
                        credits: Number(credits),
                        recommendedSemester: recommendedSemester ? Number(recommendedSemester) : null,
                        description: description || null,
                        prerequisiteIds,
                    }),
                });
                setFeedback({ type: "success", message: "Mata kuliah ditambahkan." });
                setOpen(false);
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
            const next = archiveTarget.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE";
            await apiFetch(`/api/admin/courses/${archiveTarget.id}`, {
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
            setStudyProgramId(programs[0]?.id ?? "");
            setCode("");
            setName("");
            setCredits("3");
            setRecommendedSemester("1");
            setDescription("");
            setPrerequisiteIds([]);
            setOpen(true);
          }}>
            <Plus className="h-4 w-4"/>
            Tambah Mata Kuliah
          </Button>
        }
      >
        <SearchInput value={search} onChange={(val) => {
            setSearch(val);
            pagination.resetPage();
        }} placeholder="Cari kode atau nama mata kuliah..." className="w-full sm:max-w-xs"/>
      </TableToolbar>

      {filtered.length === 0 ? (<EmptyState title={search ? "Mata kuliah tidak ditemukan" : "Belum ada mata kuliah"} description={search ? `Tidak ada mata kuliah yang cocok dengan "${search}".` : "Tambahkan mata kuliah dan prasyaratnya."} action={search ? (<Button variant="outline" size="sm" onClick={() => setSearch("")}>Reset Pencarian</Button>) : null}/>) : (<Card>
          <TableMobileList>
            {pagination.pagedItems.map((c) => (
              <TableMobileCard
                key={c.id}
                title={`${c.code} • ${c.name}`}
                subtitle={`${c.study_program_name} • ${c.credits} SKS`}
                badge={<StatusBadge status={c.status}/>}
                meta={
                  <>
                    <p>{c.recommended_semester ? `Semester ${c.recommended_semester}` : "Semester Umum"}</p>
                    {c.prerequisites.length > 0 ? (
                      <p>Prasyarat: {c.prerequisites.map((p) => p.code).join(", ")}</p>
                    ) : null}
                  </>
                }
                actions={
                  <>
                    <Button size="sm" variant="outline" onClick={() => {
                      setEditTarget(c);
                      setStudyProgramId(c.study_program_id);
                      setCode(c.code);
                      setName(c.name);
                      setCredits(String(c.credits));
                      setRecommendedSemester(c.recommended_semester ? String(c.recommended_semester) : "");
                      setDescription(c.description ?? "");
                      setPrerequisiteIds(c.prerequisites.map((p) => p.prerequisiteCourseId));
                    }}>
                      Ubah
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(c)}>
                      {c.status === "ACTIVE" ? "Arsipkan" : "Aktifkan"}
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
                  { className: "w-[11%] xl:w-[10%]" },
                  { className: "w-[21%] xl:w-[23%]" },
                  { className: "hidden md:table-column md:w-[16%] xl:w-[18%]" },
                  { className: "w-[8%]" },
                  { className: "hidden lg:table-column lg:w-[12%]" },
                  { className: "w-[11%] xl:w-[10%]" },
                  { className: "w-[21%] xl:w-[19%]" },
                ]}
              />
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead>Mata Kuliah</TableHead>
                  <TableHead className="hidden md:table-cell">Program Studi</TableHead>
                  <TableHead>SKS</TableHead>
                  <TableHead className="hidden lg:table-cell">Prasyarat</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagination.pagedItems.map((c) => {
                  const visiblePrereqs = c.prerequisites.slice(0, 2);
                  const extraPrereqs = c.prerequisites.length - visiblePrereqs.length;
                  const prereqTitle = c.prerequisites.map((p) => p.code).join(", ");
                  return (<TableRow key={c.id}>
                    <TableCell className="whitespace-nowrap font-semibold">{c.code}</TableCell>
                    <TableCell>
                      <TableTwoLineCell
                        primary={c.name}
                        secondary={c.recommended_semester ? `Semester ${c.recommended_semester}` : "Umum"}
                      />
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="line-clamp-2 leading-snug text-[#475569]" title={c.study_program_name}>
                        {c.study_program_name}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums">{c.credits} SKS</TableCell>
                    <TableCell className="hidden lg:table-cell" title={prereqTitle || undefined}>
                      {c.prerequisites.length === 0 ? (<span className="text-xs text-[#64748B]">Tidak ada</span>) : (<div className="flex items-center gap-1 overflow-hidden">
                          {visiblePrereqs.map((p) => (<Badge key={p.prerequisiteCourseId} variant="info">
                              {p.code}
                            </Badge>))}
                          {extraPrereqs > 0 ? <Badge variant="neutral">+{extraPrereqs}</Badge> : null}
                        </div>)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap"><StatusBadge status={c.status}/></TableCell>
                    <TableActionsCell>
                      <Button size="sm" variant="outline" onClick={() => {
                        setEditTarget(c);
                        setStudyProgramId(c.study_program_id);
                        setCode(c.code);
                        setName(c.name);
                        setCredits(String(c.credits));
                        setRecommendedSemester(c.recommended_semester ? String(c.recommended_semester) : "");
                        setDescription(c.description ?? "");
                        setPrerequisiteIds(c.prerequisites.map((p) => p.prerequisiteCourseId));
                      }}>
                        Ubah
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setArchiveTarget(c)}>
                        {c.status === "ACTIVE" ? "Arsipkan" : "Aktifkan"}
                      </Button>
                    </TableActionsCell>
                  </TableRow>);
                })}
              </TableBody>
            </Table>
          </div>
          <PaginationControls pagination={pagination} itemLabel="mata kuliah"/>
        </Card>)}

      <Modal open={open || Boolean(editTarget)} onClose={() => {
            setOpen(false);
            setEditTarget(null);
        }} title={editTarget ? `Ubah Mata Kuliah (${editTarget.code})` : "Tambah Mata Kuliah"}>
        <form onSubmit={handleSave} className="space-y-4">
          {!editTarget ? (<div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="crs-prodi" required>Program Studi</Label>
                <Select id="crs-prodi" value={studyProgramId} onChange={(e) => setStudyProgramId(e.target.value)}>
                  {programs.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="crs-code" required>Kode MK</Label>
                <Input id="crs-code" value={code} onChange={(e) => setCode(e.target.value)} required/>
              </div>
            </div>) : null}

          <div className="space-y-1.5">
            <Label htmlFor="crs-name" required>Nama Mata Kuliah</Label>
            <Input id="crs-name" value={name} onChange={(e) => setName(e.target.value)} required/>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="crs-sks" required>SKS</Label>
              <Input id="crs-sks" type="number" min={1} max={12} value={credits} onChange={(e) => setCredits(e.target.value)} required/>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="crs-sem">Rekomendasi Semester</Label>
              <Input id="crs-sem" type="number" min={1} max={14} value={recommendedSemester} onChange={(e) => setRecommendedSemester(e.target.value)}/>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="crs-desc">Deskripsi</Label>
            <Textarea id="crs-desc" value={description} onChange={(e) => setDescription(e.target.value)}/>
          </div>

          <div className="space-y-1.5">
            <Label>Mata Kuliah Prasyarat</Label>
            <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-lg border border-[#E2E8F0] p-2.5">
              {initialItems
            .filter((c) => c.id !== editTarget?.id)
            .map((c) => (<label key={c.id} className="flex items-center gap-2 text-xs text-[#172033] cursor-pointer">
                    <input type="checkbox" checked={prerequisiteIds.includes(c.id)} onChange={() => togglePrereq(c.id)} className="rounded border-[#CBD5E1]"/>
                    <span>{c.code}: {c.name}</span>
                  </label>))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { setOpen(false); setEditTarget(null); }}>Batal</Button>
            <Button type="submit" disabled={loading}>{loading ? "Menyimpan..." : "Simpan"}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(archiveTarget)} onClose={() => setArchiveTarget(null)} onConfirm={handleToggleStatus} loading={loading} destructive={archiveTarget?.status === "ACTIVE"} title={archiveTarget?.status === "ACTIVE" ? "Arsipkan Mata Kuliah?" : "Aktifkan Mata Kuliah?"} description={`Riwayat kelas dan nilai untuk ${archiveTarget?.name} tetap terjaga. Lanjutkan?`}/>
    </div>);
}
