"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, KeyRound, QrCode } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { formatDateTimeID } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PaginationControls, usePagination } from "@/components/ui/pagination";
import { Badge } from "@/components/ui/badge";
import { EmptyState, FeedbackAlert } from "@/components/ui/feedback";
import { QrScannerModal } from "@/components/student/qr-scanner-modal";

const MOBILE_UA_REGEX = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
const COARSE_TOUCH_MEDIA_QUERY = "(hover: none) and (pointer: coarse)";

function subscribeTouchMedia(callback) {
  if (typeof window === "undefined" || !window.matchMedia) {
    return () => {};
  }
  const mql = window.matchMedia(COARSE_TOUCH_MEDIA_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function useIsMobileDevice(initialIsMobile) {
  return React.useSyncExternalStore(
    subscribeTouchMedia,
    () => {
      if (initialIsMobile) return true;
      if (typeof navigator !== "undefined" && MOBILE_UA_REGEX.test(navigator.userAgent)) {
        return true;
      }
      if (typeof window !== "undefined" && window.matchMedia) {
        return window.matchMedia(COARSE_TOUCH_MEDIA_QUERY).matches;
      }
      return false;
    },
    () => Boolean(initialIsMobile)
  );
}

export function StudentAttendanceClient({ openQrSessions, recaps, initialIsMobile = false }) {
  const router = useRouter();
  const isMobile = useIsMobileDevice(initialIsMobile);
  const recapsPagination = usePagination(recaps, 10);
  const pendingSessions = React.useMemo(
    () => openQrSessions.filter((s) => !s.already_recorded),
    [openQrSessions]
  );
  const [sessionId, setSessionId] = React.useState(pendingSessions[0]?.session_id ?? "");
  const [tokenOrCode, setTokenOrCode] = React.useState("");
  const [scannerOpen, setScannerOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [feedback, setFeedback] = React.useState(null);

  const effectiveSessionId = pendingSessions.some((s) => s.session_id === sessionId)
    ? sessionId
    : (pendingSessions[0]?.session_id ?? "");

  async function submitCheckIn(targetSessionId, code) {
    setLoading(true);
    setFeedback(null);
    try {
      await apiFetch("/api/student/attendance/checkin", {
        method: "POST",
        body: JSON.stringify({
          sessionId: targetSessionId || undefined,
          tokenOrCode: code,
        }),
      });
      setTokenOrCode("");
      setFeedback({ type: "success", message: "Presensi Anda berhasil dicatat (Hadir)." });
      router.refresh();
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckIn(e) {
    e.preventDefault();
    await submitCheckIn(effectiveSessionId, tokenOrCode);
  }

  function handleQrDetected(decodedText) {
    setScannerOpen(false);
    void submitCheckIn(effectiveSessionId, decodedText);
  }

  return (
    <div className="space-y-6">
      {feedback ? <FeedbackAlert type={feedback.type} message={feedback.message} /> : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isMobile ? (
              <QrCode className="h-5 w-5 text-primary" />
            ) : (
              <KeyRound className="h-5 w-5 text-primary" />
            )}
            {isMobile ? "Presensi QR / Kode Aktif" : "Presensi Kode Aktif"}
          </CardTitle>
          <CardDescription>
            {isMobile
              ? "Pindai QR Code dengan kamera HP atau masukkan 6 karakter kode presensi yang ditampilkan dosen di kelas."
              : "Masukkan 6 karakter kode presensi yang ditampilkan dosen di kelas."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {isMobile ? (
            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" onClick={() => setScannerOpen(true)} disabled={loading}>
                <Camera className="h-4 w-4" />
                Scan QR Kamera
              </Button>
              <span className="text-xs text-[#64748B]">
                Presensi otomatis dikirim setelah QR Code terbaca.
              </span>
            </div>
          ) : null}

          {openQrSessions.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              {isMobile
                ? "Saat ini belum ada sesi presensi aktif saat halaman dimuat. Jika dosen baru saja menampilkan QR, Anda tetap dapat menekan \"Scan QR Kamera\"."
                : "Saat ini belum ada sesi presensi yang sedang berlangsung pada kelas Anda."}
            </p>
          ) : (
            <form
              onSubmit={handleCheckIn}
              className={isMobile ? "max-w-xl space-y-4 border-t border-[#E2E8F0] pt-4" : "max-w-xl space-y-4"}
            >
              {isMobile ? (
                <p className="text-xs font-medium uppercase tracking-wide text-[#64748B]">
                  Atau masukkan kode alternatif secara manual
                </p>
              ) : null}
              <div className="space-y-1.5">
                <Label htmlFor="att-sess">Pilih Sesi Pertemuan</Label>
                <Select
                  id="att-sess"
                  value={effectiveSessionId}
                  onChange={(e) => setSessionId(e.target.value)}
                >
                  {openQrSessions.map((s) => (
                    <option key={s.session_id} value={s.session_id} disabled={s.already_recorded}>
                      {s.course_code}-{s.class_code} • Pertemuan {s.meeting_number}
                      {s.already_recorded
                        ? " (Sudah Presensi)"
                        : ` (Tutup: ${formatDateTimeID(s.closes_at)})`}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="att-code" required>
                  Kode Presensi (6 Karakter)
                </Label>
                <Input
                  id="att-code"
                  placeholder="Contoh: 7K9M2P"
                  value={tokenOrCode}
                  onChange={(e) => setTokenOrCode(e.target.value)}
                  required
                />
              </div>
              <Button
                type="submit"
                variant={isMobile ? "outline" : "default"}
                disabled={loading || pendingSessions.length === 0}
              >
                <CheckCircle2 className="h-4 w-4" />
                {loading ? "Memvalidasi..." : "Kirim Presensi"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      {isMobile ? (
        <QrScannerModal
          open={scannerOpen}
          onClose={() => setScannerOpen(false)}
          onDetected={handleQrDetected}
        />
      ) : null}

      {recaps.length === 0 ? (
        <EmptyState
          title="Belum ada riwayat presensi"
          description="Rekap kehadiran muncul setelah KRS disetujui dan dosen membuka sesi presensi."
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Rekap Kehadiran Per Mata Kuliah</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mata Kuliah</TableHead>
                  <TableHead>Total Sesi</TableHead>
                  <TableHead>Hadir</TableHead>
                  <TableHead>Izin</TableHead>
                  <TableHead>Sakit</TableHead>
                  <TableHead>Alpa</TableHead>
                  <TableHead>Persentase</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recapsPagination.pagedItems.map((r) => {
                  const pct =
                    r.total_sessions > 0
                      ? Math.round((r.present_count / r.total_sessions) * 100)
                      : 100;
                  return (
                    <TableRow key={r.class_offering_id}>
                      <TableCell className="font-medium">
                        {r.course_code}-{r.class_code} • {r.course_name}
                      </TableCell>
                      <TableCell>{r.total_sessions}</TableCell>
                      <TableCell className="font-semibold text-[#16803D]">{r.present_count}</TableCell>
                      <TableCell>{r.excused_count}</TableCell>
                      <TableCell>{r.sick_count}</TableCell>
                      <TableCell className="text-[#C53030]">{r.absent_count}</TableCell>
                      <TableCell>
                        <Badge variant={pct >= 75 ? "success" : "warning"}>{pct}%</Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
          <PaginationControls pagination={recapsPagination} itemLabel="mata kuliah" />
        </Card>
      )}
    </div>
  );
}
