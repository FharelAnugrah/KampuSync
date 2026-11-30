function encodeUserInfoPart(value) {
    let decoded = value;
    try {
        decoded = decodeURIComponent(value);
    }
    catch {
        // Keep raw value when '%' is not part of a valid percent-encoded escape sequence.
    }
    return encodeURIComponent(decoded);
}

/**
 * Normalizes a PostgreSQL connection URL so special characters in userinfo
 * (such as '@' or '#' in passwords) are safely percent-encoded without double-encoding.
 */
export function normalizeDatabaseUrl(rawUrl) {
    const trimmed = String(rawUrl ?? "").trim();
    if (!trimmed) {
        return "";
    }
    const protocolMatch = /^(postgres(?:ql)?:\/\/)(.+)$/i.exec(trimmed);
    if (!protocolMatch) {
        return trimmed;
    }
    const [, scheme, rest] = protocolMatch;
    const slashIdx = rest.indexOf("/");
    const queryIdx = rest.indexOf("?");
    const delims = [slashIdx, queryIdx].filter((idx) => idx !== -1);
    const firstDelim = delims.length > 0 ? Math.min(...delims) : rest.length;

    let atIdx = rest.lastIndexOf("@", firstDelim);
    if (atIdx === -1) {
        atIdx = rest.lastIndexOf("@");
    }
    if (atIdx === -1) {
        return trimmed;
    }

    const userinfo = rest.slice(0, atIdx);
    const hostAndRest = rest.slice(atIdx + 1);
    const colonIdx = userinfo.indexOf(":");
    const encodedUserinfo = colonIdx === -1
        ? encodeUserInfoPart(userinfo)
        : `${encodeUserInfoPart(userinfo.slice(0, colonIdx))}:${encodeUserInfoPart(userinfo.slice(colonIdx + 1))}`;

    return `${scheme}${encodedUserinfo}@${hostAndRest}`;
}

/**
 * Reads and normalizes DATABASE_URL from environment variables.
 */
export function getDatabaseUrl(env = process.env) {
    const raw = env.DATABASE_URL?.trim();
    if (!raw) {
        const err = new Error("DATABASE_URL is not set. Configure it in .env.local (see .env.example).");
        err.code = "MISSING_DATABASE_URL";
        throw err;
    }
    return normalizeDatabaseUrl(raw);
}

/**
 * Builds consistent pg.Pool options from a PostgreSQL connection string.
 */
export function createPoolConfig(connectionString, overrides = {}) {
    return {
        connectionString: normalizeDatabaseUrl(connectionString),
        max: 10,
        idleTimeoutMillis: 30_000,
        connectionTimeoutMillis: 5_000,
        ...overrides,
    };
}

/**
 * Maps PostgreSQL / network driver errors to safe, actionable diagnostics without exposing secrets.
 */
export function describeDatabaseError(error) {
    const code = typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "";
    const message = error instanceof Error ? error.message : String(error ?? "");

    switch (code) {
        case "MISSING_DATABASE_URL":
            return {
                isConnectionError: true,
                code,
                userMessage: "Konfigurasi DATABASE_URL belum diatur. Periksa file .env.local.",
                hint: "Salin .env.example ke .env.local lalu isi DATABASE_URL PostgreSQL Anda.",
            };
        case "ERR_INVALID_URL":
            return {
                isConnectionError: true,
                code,
                userMessage: "Format DATABASE_URL tidak valid. Periksa konfigurasi koneksi database.",
                hint: "Pastikan karakter khusus pada password (mis. @ menjadi %40) sudah di-encode pada DATABASE_URL.",
            };
        case "ECONNREFUSED":
            return {
                isConnectionError: true,
                code,
                userMessage: "Tidak dapat terhubung ke server PostgreSQL. Pastikan layanan database sedang berjalan.",
                hint: "Periksa apakah service PostgreSQL aktif dan host/port pada DATABASE_URL sudah benar.",
            };
        case "ENOTFOUND":
            return {
                isConnectionError: true,
                code,
                userMessage: "Host database PostgreSQL tidak ditemukan. Periksa konfigurasi DATABASE_URL.",
                hint: "Pastikan nama host benar dan karakter '@' pada password di-encode sebagai '%40'.",
            };
        case "EACCES":
            return {
                isConnectionError: true,
                code,
                userMessage: "Akses jaringan ke database PostgreSQL ditolak oleh sistem/sandbox.",
                hint: "Pastikan proses server memiliki izin koneksi TCP ke host dan port PostgreSQL.",
            };
        case "ETIMEDOUT":
            return {
                isConnectionError: true,
                code,
                userMessage: "Koneksi ke database PostgreSQL melebihi batas waktu.",
                hint: "Periksa jaringan, firewall, atau status server PostgreSQL.",
            };
        case "28P01":
        case "28000":
            return {
                isConnectionError: true,
                code,
                userMessage: "Autentikasi ke database PostgreSQL gagal. Periksa username atau password.",
                hint: "Pastikan username/password pada DATABASE_URL benar (encode karakter khusus seperti '@' -> '%40').",
            };
        case "3D000":
            return {
                isConnectionError: true,
                code,
                userMessage: "Database target tidak ditemukan di server PostgreSQL.",
                hint: "Buat database sesuai nama di DATABASE_URL lalu jalankan npm run db:migrate && npm run db:seed.",
            };
        case "57P03":
            return {
                isConnectionError: true,
                code,
                userMessage: "Server PostgreSQL belum siap menerima koneksi. Coba beberapa saat lagi.",
                hint: "Tunggu PostgreSQL selesai startup lalu ulangi permintaan.",
            };
        case "53300":
            return {
                isConnectionError: true,
                code,
                userMessage: "Koneksi ke database sedang penuh. Coba beberapa saat lagi.",
                hint: "Periksa jumlah koneksi aktif pada PostgreSQL.",
            };
        default:
            if (/connection terminated unexpectedly|timeout exceeded when trying to connect/i.test(message)) {
                return {
                    isConnectionError: true,
                    code: code || "CONNECTION_TIMEOUT",
                    userMessage: "Koneksi ke database PostgreSQL terputus atau timeout.",
                    hint: "Periksa apakah layanan PostgreSQL berjalan normal dan dapat diakses.",
                };
            }
            return {
                isConnectionError: false,
                code,
                userMessage: "Terjadi kesalahan internal server.",
                hint: "",
            };
    }
}
