"use client";
import * as React from "react";
import jsQR from "jsqr";
import { Camera, RefreshCw } from "lucide-react";
import { Modal } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label, Select } from "@/components/ui/form-controls";
import { FeedbackAlert } from "@/components/ui/feedback";

const SCAN_INTERVAL_MS = 120;
const MAX_SCAN_WIDTH = 640;

function mapCameraError(err) {
  if (!err || typeof err !== "object") {
    return "Gagal mengakses kamera. Silakan gunakan input kode 6 karakter.";
  }
  switch (err.name) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      return "Izin kamera ditolak. Izinkan akses kamera di browser atau masukkan kode 6 karakter secara manual.";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "Perangkat kamera tidak ditemukan. Pastikan kamera terpasang atau gunakan kode 6 karakter.";
    case "NotReadableError":
    case "TrackStartError":
      return "Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.";
    case "SecurityError":
      return "Akses kamera hanya tersedia melalui HTTPS atau localhost. Gunakan kode 6 karakter jika mengakses via HTTP.";
    default:
      return err.message || "Gagal mengakses kamera. Silakan gunakan kode 6 karakter.";
  }
}

function QrScannerSession({ requestedDeviceId, onActiveDeviceChange, onCamerasChange, onClose, onDetected }) {
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const streamRef = React.useRef(null);
  const rafRef = React.useRef(0);
  const detectedRef = React.useRef(false);
  const onDetectedRef = React.useRef(onDetected);
  const onActiveDeviceRef = React.useRef(onActiveDeviceChange);
  const onCamerasRef = React.useRef(onCamerasChange);

  const supportsCamera =
    typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
  const [status, setStatus] = React.useState(supportsCamera ? "starting" : "error");
  const [errorMessage, setErrorMessage] = React.useState(
    supportsCamera
      ? null
      : "Browser atau koneksi saat ini tidak mendukung akses kamera (memerlukan HTTPS atau localhost)."
  );
  const [retryNonce, setRetryNonce] = React.useState(0);

  React.useEffect(() => {
    onDetectedRef.current = onDetected;
    onActiveDeviceRef.current = onActiveDeviceChange;
    onCamerasRef.current = onCamerasChange;
  }, [onDetected, onActiveDeviceChange, onCamerasChange]);

  const stopCamera = React.useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  React.useEffect(() => {
    if (!supportsCamera) return;

    let cancelled = false;
    detectedRef.current = false;

    async function startScanner() {
      try {
        const videoConstraints = requestedDeviceId
          ? { deviceId: { exact: requestedDeviceId } }
          : { facingMode: { ideal: "environment" } };
        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        if (cancelled) {
          for (const track of stream.getTracks()) track.stop();
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        if (cancelled) {
          stopCamera();
          return;
        }

        const currentTrackId = stream.getVideoTracks()[0]?.getSettings?.().deviceId ?? "";
        onActiveDeviceRef.current(currentTrackId);

        if (navigator.mediaDevices.enumerateDevices) {
          const devices = await navigator.mediaDevices.enumerateDevices();
          if (!cancelled) {
            onCamerasRef.current(devices.filter((d) => d.kind === "videoinput"));
          }
        }

        setErrorMessage(null);
        setStatus("scanning");
        let lastScanAt = 0;

        const tick = (now) => {
          if (cancelled || detectedRef.current) return;
          const v = videoRef.current;
          const canvas = canvasRef.current;
          if (
            v &&
            canvas &&
            v.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA &&
            v.videoWidth > 0 &&
            v.videoHeight > 0 &&
            now - lastScanAt >= SCAN_INTERVAL_MS
          ) {
            lastScanAt = now;
            const scale = Math.min(1, MAX_SCAN_WIDTH / v.videoWidth);
            const width = Math.max(1, Math.round(v.videoWidth * scale));
            const height = Math.max(1, Math.round(v.videoHeight * scale));
            if (canvas.width !== width || canvas.height !== height) {
              canvas.width = width;
              canvas.height = height;
            }
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(v, 0, 0, width, height);
              const imageData = ctx.getImageData(0, 0, width, height);
              const code = jsQR(imageData.data, width, height, {
                inversionAttempts: "attemptBoth",
              });
              if (code?.data) {
                detectedRef.current = true;
                stopCamera();
                onDetectedRef.current(code.data);
                return;
              }
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };

        rafRef.current = requestAnimationFrame(tick);
      } catch (err) {
        if (!cancelled) {
          stopCamera();
          setStatus("error");
          setErrorMessage(mapCameraError(err));
        }
      }
    }

    void startScanner();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [supportsCamera, requestedDeviceId, retryNonce, stopCamera]);

  return (
    <div className="space-y-4">
      {errorMessage ? <FeedbackAlert type="error" message={errorMessage} /> : null}

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#0F172A]">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          aria-label="Pratinjau kamera pemindai QR"
          className="h-full w-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

        {status === "scanning" ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="relative h-48 w-48 rounded-xl border-2 border-white/50 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]">
              <span className="absolute -left-0.5 -top-0.5 h-6 w-6 rounded-tl-xl border-l-4 border-t-4 border-white" />
              <span className="absolute -right-0.5 -top-0.5 h-6 w-6 rounded-tr-xl border-r-4 border-t-4 border-white" />
              <span className="absolute -bottom-0.5 -left-0.5 h-6 w-6 rounded-bl-xl border-b-4 border-l-4 border-white" />
              <span className="absolute -bottom-0.5 -right-0.5 h-6 w-6 rounded-br-xl border-b-4 border-r-4 border-white" />
            </div>
          </div>
        ) : null}

        {status === "starting" ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0F172A]/80 text-white">
            <Camera className="h-7 w-7 animate-pulse" aria-hidden="true" />
            <p className="text-sm font-medium">Membuka kamera...</p>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#64748B]">
          {status === "scanning"
            ? "Memindai otomatis... Pastikan QR Code berada di dalam kotak."
            : status === "error"
              ? "Kamera tidak aktif. Gunakan tombol Coba Lagi atau kode 6 karakter."
              : "Menyiapkan perangkat kamera..."}
        </p>
        <div className="flex items-center gap-2">
          {status === "error" && supportsCamera ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setStatus("starting");
                setErrorMessage(null);
                setRetryNonce((n) => n + 1);
              }}
            >
              <RefreshCw className="h-4 w-4" />
              Coba Lagi
            </Button>
          ) : null}
          <Button type="button" size="sm" variant="outline" onClick={onClose}>
            Tutup
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Camera modal that scans QR payloads via jsQR and emits the decoded text once.
 */
export function QrScannerModal({ open, onClose, onDetected }) {
  const [cameras, setCameras] = React.useState([]);
  const [requestedDeviceId, setRequestedDeviceId] = React.useState("");
  const [activeDeviceId, setActiveDeviceId] = React.useState("");

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Pindai QR Code Presensi"
      description="Arahkan kamera ke QR Code yang ditampilkan dosen di kelas. Presensi akan dikirim otomatis setelah terbaca."
    >
      <div className="space-y-4">
        {open && cameras.length > 1 ? (
          <div className="space-y-1.5">
            <Label htmlFor="qr-camera-select">Pilih Kamera</Label>
            <Select
              id="qr-camera-select"
              value={requestedDeviceId || activeDeviceId}
              onChange={(e) => setRequestedDeviceId(e.target.value)}
            >
              {cameras.map((cam, idx) => (
                <option key={cam.deviceId || idx} value={cam.deviceId}>
                  {cam.label || `Kamera ${idx + 1}`}
                </option>
              ))}
            </Select>
          </div>
        ) : null}

        {open ? (
          <QrScannerSession
            key={requestedDeviceId || "default"}
            requestedDeviceId={requestedDeviceId}
            onActiveDeviceChange={setActiveDeviceId}
            onCamerasChange={setCameras}
            onClose={onClose}
            onDetected={onDetected}
          />
        ) : null}
      </div>
    </Modal>
  );
}
