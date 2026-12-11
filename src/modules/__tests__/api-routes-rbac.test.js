import { beforeEach, describe, expect, it, vi } from "vitest";
import { hashPassword } from "@/lib/auth/password";

const mockGetCurrentUser = vi.fn();
const mockQuery = vi.fn();
const mockCheckDb = vi.fn();
const mockCreateFaculty = vi.fn();
const mockGetAdminReportsSummary = vi.fn();
const mockSaveOrSubmitStudyPlan = vi.fn();
const mockUpsertGradeComponents = vi.fn();
const mockListUserNotifications = vi.fn();
const mockMarkNotificationRead = vi.fn();

vi.mock("@/lib/auth/current-user", () => ({
    getCurrentUser: mockGetCurrentUser,
    getHomePathForRole: (role) => {
        if (role === "ADMIN") return "/admin";
        if (role === "LECTURER") return "/lecturer";
        return "/student";
    },
}));

vi.mock("@/lib/db/pool", () => ({
    query: mockQuery,
    checkDatabaseConnection: mockCheckDb,
}));

vi.mock("@/modules/academic-master/master.service", async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        createFaculty: mockCreateFaculty,
    };
});

vi.mock("@/modules/reports/reports.service", () => ({
    getAdminReportsSummary: mockGetAdminReportsSummary,
}));

vi.mock("@/modules/study-plans/study-plan.service", async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        saveOrSubmitStudyPlan: mockSaveOrSubmitStudyPlan,
    };
});

vi.mock("@/modules/grades/grades.service", async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        upsertGradeComponents: mockUpsertGradeComponents,
    };
});

vi.mock("@/modules/portal/portal.service", async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        listUserNotifications: mockListUserNotifications,
        markNotificationRead: mockMarkNotificationRead,
    };
});

function jsonRequest(url, method, body) {
    return new Request(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });
}

describe("API Route RBAC, Auth & Input Validation Contracts (NFR-001, NFR-002)", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("GET /api/auth/me returns 401 when unauthenticated and 200 with user profile when signed in", async () => {
        const { GET } = await import("@/app/api/auth/me/route");
        mockGetCurrentUser.mockResolvedValueOnce(null);
        const unauthRes = await GET();
        expect(unauthRes.status).toBe(401);

        mockGetCurrentUser.mockResolvedValueOnce({
            id: "u-1",
            email: "nadia@student.kampusync.ac.id",
            role: "STUDENT",
            fullName: "Nadia Putri",
        });
        const authRes = await GET();
        expect(authRes.status).toBe(200);
        const json = await authRes.json();
        expect(json.ok).toBe(true);
        expect(json.data.role).toBe("STUDENT");
    });

    it("POST /api/auth/login enforces Zod validation, uniform error, inactive check, and HttpOnly cookie", async () => {
        const { POST } = await import("@/app/api/auth/login/route");

        const badReq = await POST(jsonRequest("http://localhost/api/auth/login", "POST", { identifier: "", password: "" }));
        expect(badReq.status).toBe(400);

        mockQuery.mockResolvedValueOnce({ rows: [] });
        const notFoundRes = await POST(
            jsonRequest("http://localhost/api/auth/login", "POST", {
                identifier: "unknown@kampusync.ac.id",
                password: "Kampusync123!",
            })
        );
        expect(notFoundRes.status).toBe(401);
        const notFoundBody = await notFoundRes.json();

        const validHash = hashPassword("Kampusync123!");
        mockQuery.mockResolvedValueOnce({
            rows: [{ id: "u-1", email: "nadia@student.kampusync.ac.id", password_hash: validHash, role: "STUDENT", is_active: true }],
        });
        const wrongPassRes = await POST(
            jsonRequest("http://localhost/api/auth/login", "POST", {
                identifier: "nadia@student.kampusync.ac.id",
                password: "WrongPassword!",
            })
        );
        expect(wrongPassRes.status).toBe(401);
        const wrongPassBody = await wrongPassRes.json();
        expect(wrongPassBody.error).toBe(notFoundBody.error);

        mockQuery.mockResolvedValueOnce({
            rows: [{ id: "u-2", email: "off@kampusync.ac.id", password_hash: validHash, role: "STUDENT", is_active: false }],
        });
        const inactiveRes = await POST(
            jsonRequest("http://localhost/api/auth/login", "POST", {
                identifier: "off@kampusync.ac.id",
                password: "Kampusync123!",
            })
        );
        expect(inactiveRes.status).toBe(403);

        mockQuery
            .mockResolvedValueOnce({
                rows: [{ id: "u-1", email: "nadia@student.kampusync.ac.id", password_hash: validHash, role: "STUDENT", is_active: true }],
            })
            .mockResolvedValueOnce({ rows: [] });
        const okRes = await POST(
            jsonRequest("http://localhost/api/auth/login", "POST", {
                identifier: "2024101001",
                password: "Kampusync123!",
            })
        );
        expect(okRes.status).toBe(200);
        const okBody = await okRes.json();
        expect(okBody.data.redirectTo).toBe("/student");
        expect(okRes.headers.get("set-cookie")).toContain("kampusync_session=");
        expect(okRes.headers.get("set-cookie")?.toLowerCase()).toContain("httponly");
    });

    it("POST /api/auth/logout clears session cookie", async () => {
        const { POST } = await import("@/app/api/auth/logout/route");
        const res = await POST();
        expect(res.status).toBe(200);
        expect(res.headers.get("set-cookie")).toContain("kampusync_session=;");
        expect(res.headers.get("set-cookie")).toContain("Max-Age=0");
    });

    it("GET /api/health reports database status and maps connection errors to 503", async () => {
        const { GET } = await import("@/app/api/health/route");
        mockCheckDb.mockResolvedValueOnce({ connected: true, database: "kampusync_db", latencyMs: 4 });
        const okRes = await GET();
        expect(okRes.status).toBe(200);

        mockCheckDb.mockRejectedValueOnce({ code: "ECONNREFUSED" });
        const errRes = await GET();
        expect(errRes.status).toBe(503);
        const errBody = await errRes.json();
        expect(errBody.code).toBe("DATABASE_CONNECTION_ERROR");
    });

    it("Admin endpoints reject unauthenticated (401) and non-admin (403) callers", async () => {
        const { POST: postFaculty } = await import("@/app/api/admin/faculties/route");
        const { GET: exportCsv } = await import("@/app/api/admin/reports/export/route");

        mockGetCurrentUser.mockResolvedValueOnce(null);
        expect((await postFaculty(jsonRequest("http://localhost/api/admin/faculties", "POST", { code: "FT", name: "Teknik" }))).status).toBe(401);

        mockGetCurrentUser.mockResolvedValueOnce({ id: "u-stu", role: "STUDENT" });
        expect((await postFaculty(jsonRequest("http://localhost/api/admin/faculties", "POST", { code: "FT", name: "Teknik" }))).status).toBe(403);

        mockGetCurrentUser.mockResolvedValueOnce({ id: "u-lec", role: "LECTURER" });
        expect((await exportCsv(new Request("http://localhost/api/admin/reports/export"))).status).toBe(403);

        mockGetCurrentUser.mockResolvedValueOnce({ id: "u-adm", role: "ADMIN" });
        mockCreateFaculty.mockResolvedValueOnce({ id: "fac-1", code: "FT", name: "Fakultas Teknik" });
        const createdRes = await postFaculty(
            jsonRequest("http://localhost/api/admin/faculties", "POST", { code: "FT", name: "Fakultas Teknik" })
        );
        expect(createdRes.status).toBe(201);

        mockGetCurrentUser.mockResolvedValueOnce({ id: "u-adm", role: "ADMIN" });
        mockGetAdminReportsSummary.mockResolvedValueOnce({
            programStats: [
                {
                    faculty_name: "Fakultas Teknologi Informasi",
                    program_code: "IF",
                    program_name: "Teknik Informatika",
                    degree_level: "S1",
                    active_students: 2,
                    inactive_students: 0,
                    active_courses: 5,
                },
            ],
            krsSummary: [],
            attendanceSummary: [],
        });
        const csvRes = await exportCsv(new Request("http://localhost/api/admin/reports/export"));
        expect(csvRes.status).toBe(200);
        expect(csvRes.headers.get("content-type")).toContain("text/csv");
        expect(await csvRes.text()).toContain("Teknik Informatika");
    });

    it("Student KRS and Lecturer endpoints enforce role ownership and Zod validation", async () => {
        const { POST: postKrs } = await import("@/app/api/student/krs/route");
        const { POST: postComponents } = await import("@/app/api/lecturer/grades/components/route");
        const { POST: postPerwalian } = await import("@/app/api/lecturer/perwalian/[id]/route");

        mockGetCurrentUser.mockResolvedValueOnce({ id: "u-lec", role: "LECTURER" });
        expect(
            (
                await postKrs(
                    jsonRequest("http://localhost/api/student/krs", "POST", {
                        mode: "DRAFT",
                        academicPeriodId: "11111111-1111-4111-8111-111111111111",
                        classOfferingIds: [],
                    })
                )
            ).status
        ).toBe(403);

        mockGetCurrentUser.mockResolvedValueOnce({
            id: "u-stu",
            role: "STUDENT",
            student: { id: "stu-1" },
        });
        expect(
            (
                await postKrs(
                    jsonRequest("http://localhost/api/student/krs", "POST", {
                        mode: "INVALID",
                        academicPeriodId: "not-a-uuid",
                        classOfferingIds: [],
                    })
                )
            ).status
        ).toBe(400);

        mockGetCurrentUser.mockResolvedValueOnce({ id: "u-stu", role: "STUDENT" });
        expect(
            (
                await postComponents(
                    jsonRequest("http://localhost/api/lecturer/grades/components", "POST", {
                        classOfferingId: "11111111-1111-4111-8111-111111111111",
                        components: [{ name: "UAS", weight: 100 }],
                    })
                )
            ).status
        ).toBe(403);

        mockGetCurrentUser.mockResolvedValueOnce({ id: "u-adm", role: "ADMIN" });
        expect(
            (
                await postPerwalian(
                    jsonRequest("http://localhost/api/lecturer/perwalian/sp-1", "POST", {
                        decision: "APPROVED",
                    }),
                    { params: Promise.resolve({ id: "sp-1" }) }
                )
            ).status
        ).toBe(403);
    });

    it("Notifications API rejects unauthenticated access and serves authenticated users", async () => {
        const { GET, PATCH } = await import("@/app/api/notifications/route");
        mockGetCurrentUser.mockResolvedValueOnce(null);
        expect((await GET()).status).toBe(401);

        mockGetCurrentUser.mockResolvedValueOnce({ id: "u-1", role: "STUDENT", unreadNotifications: 1 });
        mockListUserNotifications.mockResolvedValueOnce([{ id: "n-1", title: "Test", is_read: false }]);
        const getRes = await GET();
        expect(getRes.status).toBe(200);
        const getJson = await getRes.json();
        expect(getJson.data.unreadCount).toBe(1);

        mockGetCurrentUser.mockResolvedValueOnce({ id: "u-1", role: "STUDENT", unreadNotifications: 1 });
        mockMarkNotificationRead.mockResolvedValueOnce(undefined);
        const patchRes = await PATCH(
            jsonRequest("http://localhost/api/notifications", "PATCH", {
                notificationId: "11111111-1111-4111-8111-111111111111",
            })
        );
        expect(patchRes.status).toBe(200);
    });
});
