import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { signSessionToken, verifySessionToken } from "@/lib/auth/session-token";
import { slotsOverlap, timeToMinutes } from "@/lib/schedule-utils";
import { formatDateID, formatDateTimeID, formatDayName, formatTimeRange } from "@/lib/utils";
import { validateStudyPlanRules } from "@/modules/study-plans/study-plan.service";
import { evaluateQrCheckIn, hashAttendanceToken } from "@/modules/attendance/attendance.service";
import { computeWeightedFinalScore } from "@/modules/grades/grades.service";
import {
    DEFAULT_POLICIES,
    getGradePointForLetter,
    resolveLetterGrade,
    resolveMaxCreditsForIps,
} from "@/modules/policies/policy.service";

describe("Password & Session Token Edge Cases (NFR-001)", () => {
    it("generates unique salts for identical passwords and rejects malformed hashes", () => {
        const hashA = hashPassword("Kampusync123!");
        const hashB = hashPassword("Kampusync123!");
        expect(hashA).not.toBe(hashB);
        expect(verifyPassword("Kampusync123!", "")).toBe(false);
        expect(verifyPassword("Kampusync123!", "bcrypt$salt$hash")).toBe(false);
        expect(verifyPassword("Kampusync123!", "scrypt$onlytwo")).toBe(false);
        expect(verifyPassword("Kampusync123!", "scrypt$salt$nothex")).toBe(false);
    });

    it("rejects null, empty, malformed, and incomplete session tokens", async () => {
        expect(await verifySessionToken(null)).toBeNull();
        expect(await verifySessionToken("")).toBeNull();
        expect(await verifySessionToken("singlepart")).toBeNull();
        expect(await verifySessionToken(".signature")).toBeNull();
        expect(await verifySessionToken("payload.")).toBeNull();
        expect(await verifySessionToken("invalid_base64!.invalid_sig!")).toBeNull();

        const missingClaimsToken = await signSessionToken({ userId: "", role: "STUDENT" }, 300);
        expect(await verifySessionToken(missingClaimsToken)).toBeNull();
    });
});

describe("Schedule & Formatting Utilities (FR-009, FR-010)", () => {
    it("parses HH:MM and HH:MM:SS timestamps accurately", () => {
        expect(timeToMinutes("08:00")).toBe(480);
        expect(timeToMinutes("13:45:30")).toBe(825);
    });

    it("detects full containment, identical slots, and non-overlapping slots", () => {
        const slotA = { dayOfWeek: 2, startTime: "09:00:00", endTime: "11:30:00" };
        expect(slotsOverlap(slotA, { dayOfWeek: 2, startTime: "09:30", endTime: "10:30" })).toBe(true);
        expect(slotsOverlap(slotA, { dayOfWeek: 2, startTime: "09:00", endTime: "11:30" })).toBe(true);
        expect(slotsOverlap(slotA, { dayOfWeek: 2, startTime: "07:00", endTime: "09:00" })).toBe(false);
        expect(slotsOverlap(slotA, { dayOfWeek: 2, startTime: "11:30", endTime: "13:00" })).toBe(false);
        expect(slotsOverlap(slotA, { dayOfWeek: 3, startTime: "09:30", endTime: "10:30" })).toBe(false);
    });

    it("formats day names, time ranges, and invalid dates safely", () => {
        expect(formatDayName(1)).toBe("Senin");
        expect(formatDayName(7)).toBe("Minggu");
        expect(formatDayName(9)).toBe("Hari 9");
        expect(formatTimeRange("08:00:00", "10:30:00")).toBe("08:00 - 10:30");
        expect(formatDateTimeID(null)).toBe("Belum tersedia");
        expect(formatDateTimeID("invalid-date")).toBe("Belum tersedia");
        expect(formatDateID(null)).toBe("Belum tersedia");
        expect(formatDateID("not-a-date")).toBe("Belum tersedia");
        expect(formatDateID("2026-08-24")).toContain("2026");
    });
});

describe("KRS Domain Validation Boundaries (FR-013)", () => {
    const makeOffering = (overrides = {}) => ({
        id: "off-1",
        courseId: "crs-1",
        courseCode: "IF202",
        courseName: "Basis Data",
        classCode: "A",
        credits: 3,
        capacity: 30,
        enrolledCount: 10,
        academicPeriodId: "per-1",
        status: "ACTIVE",
        schedules: [{ dayOfWeek: 1, startTime: "08:00", endTime: "10:30" }],
        prerequisites: [],
        ...overrides,
    });

    const makeInput = (overrides = {}) => ({
        targetPeriodId: "per-1",
        krsStartAt: new Date("2026-08-01T00:00:00Z"),
        krsEndAt: new Date("2026-08-30T23:59:59Z"),
        now: new Date("2026-08-10T10:00:00Z"),
        maxCredits: 24,
        selectedOfferings: [makeOffering()],
        passedCourseGrades: new Map(),
        gradingScale: DEFAULT_POLICIES.grading_scale,
        ...overrides,
    });

    it("rejects unconfigured KRS window, premature window, and empty selection", () => {
        const noWindow = validateStudyPlanRules(makeInput({ krsStartAt: null, krsEndAt: null }));
        expect(noWindow.map((i) => i.code)).toContain("KRS_WINDOW_NOT_CONFIGURED");

        const early = validateStudyPlanRules(makeInput({ now: new Date("2026-07-31T23:59:59Z") }));
        expect(early.map((i) => i.code)).toContain("KRS_WINDOW_CLOSED");

        const empty = validateStudyPlanRules(makeInput({ selectedOfferings: [] }));
        expect(empty.map((i) => i.code)).toContain("EMPTY_SELECTION");
    });

    it("rejects period mismatch, inactive class, duplicate offering, and duplicate course across classes", () => {
        const issues = validateStudyPlanRules(
            makeInput({
                selectedOfferings: [
                    makeOffering({ id: "off-1", courseId: "crs-1", academicPeriodId: "per-other", status: "INACTIVE" }),
                    makeOffering({ id: "off-1", courseId: "crs-1", classCode: "A" }),
                    makeOffering({
                        id: "off-2",
                        courseId: "crs-1",
                        classCode: "B",
                        schedules: [{ dayOfWeek: 2, startTime: "08:00", endTime: "10:00" }],
                    }),
                ],
            })
        );
        const codes = issues.map((i) => i.code);
        expect(codes).toContain("PERIOD_MISMATCH");
        expect(codes).toContain("OFFERING_INACTIVE");
        expect(codes).toContain("DUPLICATE_OFFERING");
        expect(codes).toContain("DUPLICATE_COURSE");
    });

    it("accepts exact credit limit, last seat capacity, and exact minimum prerequisite grade", () => {
        const issues = validateStudyPlanRules(
            makeInput({
                maxCredits: 6,
                passedCourseGrades: new Map([["crs-pre", "C"]]),
                selectedOfferings: [
                    makeOffering({
                        id: "off-1",
                        courseId: "crs-1",
                        credits: 3,
                        capacity: 11,
                        enrolledCount: 10,
                        prerequisites: [
                            { prerequisiteCourseId: "crs-pre", code: "IF101", name: "Algoritma", minimumGrade: "C" },
                        ],
                    }),
                    makeOffering({
                        id: "off-2",
                        courseId: "crs-2",
                        courseCode: "IF302",
                        credits: 3,
                        schedules: [{ dayOfWeek: 1, startTime: "10:30", endTime: "13:00" }],
                    }),
                ],
            })
        );
        expect(issues).toHaveLength(0);
    });
});

describe("QR Attendance Edge Cases (FR-019, FR-020)", () => {
    const tokenHash = hashAttendanceToken("token-abc");
    const codeHash = hashAttendanceToken("AB34XY");

    const baseCheckIn = (overrides = {}) => ({
        sessionStatus: "OPEN",
        opensAt: new Date("2026-08-10T08:00:00Z"),
        closesAt: new Date("2026-08-10T08:15:00Z"),
        now: new Date("2026-08-10T08:05:00Z"),
        qrTokenHash: tokenHash,
        fallbackCodeHash: codeHash,
        submittedTokenOrCode: "  ab34xy  ",
        isEnrolled: true,
        alreadyRecorded: false,
        ...overrides,
    });

    it("accepts trimmed case-insensitive fallback code and open sessions without closesAt", () => {
        expect(() => evaluateQrCheckIn(baseCheckIn())).not.toThrow();
        expect(() => evaluateQrCheckIn(baseCheckIn({ closesAt: null, now: new Date("2026-08-10T12:00:00Z") }))).not.toThrow();
    });

    it("throws specific AppError codes for each invalid attendance condition", () => {
        expect(() => evaluateQrCheckIn(baseCheckIn({ isEnrolled: false }))).toThrow(/tidak terdaftar/);
        expect(() => evaluateQrCheckIn(baseCheckIn({ sessionStatus: "CANCELLED" }))).toThrow(/ditutup atau dibatalkan/);
        expect(() => evaluateQrCheckIn(baseCheckIn({ now: new Date("2026-08-10T07:59:59Z") }))).toThrow(/belum dibuka/);
        expect(() => evaluateQrCheckIn(baseCheckIn({ now: new Date("2026-08-10T08:15:01Z") }))).toThrow(/kedaluwarsa/);
        expect(() => evaluateQrCheckIn(baseCheckIn({ alreadyRecorded: true }))).toThrow(/sudah tercatat/);
        expect(() => evaluateQrCheckIn(baseCheckIn({ submittedTokenOrCode: "INVALID" }))).toThrow(/tidak valid/);
    });
});

describe("Grading Scale & Academic Policy Boundaries (FR-023, FR-026)", () => {
    it("handles missing component scores as zero and rounds weighted score to 2 decimals", () => {
        const finalScore = computeWeightedFinalScore(
            [
                { id: "c1", weight: 30 },
                { id: "c2", weight: 35 },
                { id: "c3", weight: 35 },
            ],
            { c1: 80, c2: 75 }
        );
        expect(finalScore).toBe(50.25);
    });

    it("maps all grading scale boundary values accurately", () => {
        expect(resolveLetterGrade(85).letter).toBe("A");
        expect(resolveLetterGrade(84.99).letter).toBe("A-");
        expect(resolveLetterGrade(80).letter).toBe("A-");
        expect(resolveLetterGrade(75).letter).toBe("B+");
        expect(resolveLetterGrade(70).letter).toBe("B");
        expect(resolveLetterGrade(65).letter).toBe("B-");
        expect(resolveLetterGrade(60).letter).toBe("C+");
        expect(resolveLetterGrade(55).letter).toBe("C");
        expect(resolveLetterGrade(45).letter).toBe("D");
        expect(resolveLetterGrade(44.99).letter).toBe("E");
        expect(resolveLetterGrade(0).letter).toBe("E");
    });

    it("resolves grade points and IPS-based credit limits across tiers", () => {
        expect(getGradePointForLetter("a-")).toBe(3.75);
        expect(getGradePointForLetter(null)).toBe(0);
        expect(getGradePointForLetter("UNKNOWN")).toBe(0);

        expect(resolveMaxCreditsForIps(null)).toBe(24);
        expect(resolveMaxCreditsForIps(Number.NaN)).toBe(24);
        expect(resolveMaxCreditsForIps(3.0)).toBe(24);
        expect(resolveMaxCreditsForIps(2.99)).toBe(22);
        expect(resolveMaxCreditsForIps(2.5)).toBe(22);
        expect(resolveMaxCreditsForIps(2.0)).toBe(20);
        expect(resolveMaxCreditsForIps(1.75)).toBe(18);
    });
});
