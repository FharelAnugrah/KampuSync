import assert from "node:assert/strict";
import { Pool } from "pg";
import { loadLocalEnv } from "./env.js";
import { createPoolConfig, getDatabaseUrl } from "../src/lib/db/config.js";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";
const RUN_TAG = Date.now().toString(36).toUpperCase().slice(-6);

class SessionClient {
    constructor(name) {
        this.name = name;
        this.cookie = "";
    }

    async fetch(path, options = {}) {
        const headers = new Headers(options.headers || {});
        if (this.cookie) {
            headers.set("Cookie", this.cookie);
        }
        if (options.body && !headers.has("Content-Type")) {
            headers.set("Content-Type", "application/json");
        }
        const res = await fetch(`${BASE_URL}${path}`, {
            ...options,
            headers,
            redirect: options.redirect || "manual",
        });

        const setCookie = res.headers.get("set-cookie");
        if (setCookie) {
            const pair = setCookie.split(";")[0];
            if (pair.startsWith("kampusync_session=")) {
                const value = pair.slice("kampusync_session=".length);
                this.cookie = value ? pair : "";
            }
        }
        return res;
    }

    async json(path, options = {}) {
        const res = await this.fetch(path, options);
        const text = await res.text();
        let body = null;
        try {
            body = text ? JSON.parse(text) : null;
        }
        catch {
            body = { rawText: text };
        }
        return { res, body };
    }
}

const results = [];

async function testCase(id, moduleName, title, fn) {
    const started = Date.now();
    try {
        await fn();
        results.push({ id, module: moduleName, title, status: "PASS", durationMs: Date.now() - started });
        console.log(`PASS [${id}] ${title}`);
    }
    catch (error) {
        results.push({
            id,
            module: moduleName,
            title,
            status: "FAIL",
            durationMs: Date.now() - started,
            error: error?.message || String(error),
        });
        console.error(`FAIL [${id}] ${title}:`, error?.message || error);
    }
}

async function main() {
    loadLocalEnv();
    const pool = new Pool(createPoolConfig(getDatabaseUrl(), { max: 2 }));
    const created = {
        facultyId: null,
        studyProgramId: null,
        lecturer1Id: null,
        lecturer1UserId: null,
        lecturer2Id: null,
        lecturer2UserId: null,
        studentId: null,
        studentUserId: null,
        course1Id: null,
        course2Id: null,
        course3Id: null,
        offering1Id: null,
        offering2Id: null,
        offering3Id: null,
        scheduleIds: [],
        activePeriodId: null,
        studyPlanId: null,
        sessionIds: [],
    };

    const anon = new SessionClient("anon");
    const admin = new SessionClient("admin");
    const demoStudent = new SessionClient("demoStudent");
    const demoLecturer = new SessionClient("demoLecturer");
    const e2eLec1 = new SessionClient("e2eLec1");
    const e2eLec2 = new SessionClient("e2eLec2");
    const e2eStu = new SessionClient("e2eStu");

    try {
        // 1. Public & Health Checks
        await testCase("E2E-PUB-01", "Public & Health", "Landing page (/) and Login page (/login) render HTTP 200", async () => {
            const homeRes = await anon.fetch("/");
            assert.equal(homeRes.status, 200);
            const homeHtml = await homeRes.text();
            assert.match(homeHtml, /Kampusync/i);

            const loginRes = await anon.fetch("/login");
            assert.equal(loginRes.status, 200);
            const loginHtml = await loginRes.text();
            assert.match(loginHtml, /Masuk ke Kampusync/);
        });

        await testCase("E2E-PUB-02", "Public & Health", "GET /api/health confirms PostgreSQL connectivity", async () => {
            const { res, body } = await anon.json("/api/health");
            assert.equal(res.status, 200);
            assert.equal(body.ok, true);
            assert.equal(body.data.database.connected, true);
            assert.equal(body.data.database.database, "kampusync_db");
        });

        await testCase("E2E-AUTH-01", "Auth & RBAC", "Unauthenticated portal routes redirect to /login and APIs return 401", async () => {
            for (const path of ["/admin", "/lecturer", "/student", "/profile", "/notifications"]) {
                const res = await anon.fetch(path);
                assert.equal(res.status, 307, `Expected 307 for ${path}`);
                assert.match(res.headers.get("location") || "", /\/login/);
            }
            for (const api of ["/api/auth/me", "/api/admin/faculties", "/api/notifications"]) {
                const { res } = await anon.json(api);
                assert.equal(res.status, 401, `Expected 401 for ${api}`);
            }
        });

        await testCase("E2E-AUTH-02", "Auth & RBAC", "Invalid password and unknown account return identical 401 error (anti-enumeration)", async () => {
            const badUser = await anon.json("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ identifier: "tidak.ada@kampusync.ac.id", password: "Kampusync123!" }),
            });
            const badPass = await anon.json("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ identifier: "admin@kampusync.ac.id", password: "SalahPassword!" }),
            });
            assert.equal(badUser.res.status, 401);
            assert.equal(badPass.res.status, 401);
            assert.equal(badUser.body.error, badPass.body.error);
        });

        await testCase("E2E-AUTH-03", "Auth & RBAC", "Demo Admin, Lecturer, and Student (via NIM) login, redirect, and cross-role RBAC enforcement", async () => {
            const admLogin = await admin.json("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ identifier: "admin@kampusync.ac.id", password: "Kampusync123!" }),
            });
            assert.equal(admLogin.res.status, 200);
            assert.equal(admLogin.body.data.redirectTo, "/admin");
            assert.equal((await admin.fetch("/student")).status, 307);
            assert.equal((await admin.json("/api/student/krs", {
                method: "POST",
                body: JSON.stringify({ mode: "DRAFT", academicPeriodId: "11111111-1111-4111-8111-111111111111", classOfferingIds: [] }),
            })).res.status, 403);

            const stuLogin = await demoStudent.json("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ identifier: "2024101001", password: "Kampusync123!" }),
            });
            assert.equal(stuLogin.res.status, 200);
            assert.equal(stuLogin.body.data.redirectTo, "/student");
            assert.equal((await demoStudent.json("/api/admin/students")).res.status, 403);
            assert.equal((await demoStudent.json("/api/lecturer/attendance/sessions", {
                method: "POST",
                body: JSON.stringify({}),
            })).res.status, 403);

            const lecLogin = await demoLecturer.json("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ identifier: "ahmad.fauzi@kampusync.ac.id", password: "Kampusync123!" }),
            });
            assert.equal(lecLogin.res.status, 200);
            assert.equal(lecLogin.body.data.redirectTo, "/lecturer");
            assert.equal((await demoLecturer.json("/api/admin/policies")).res.status, 403);
        });

        await testCase("E2E-AUTH-04", "Auth & RBAC", "Logout clears session cookie and invalidates /api/auth/me", async () => {
            const tempClient = new SessionClient("tempLogout");
            await tempClient.json("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ identifier: "2024101001", password: "Kampusync123!" }),
            });
            assert.equal((await tempClient.json("/api/auth/me")).res.status, 200);
            const logoutRes = await tempClient.fetch("/api/auth/logout", { method: "POST" });
            assert.equal(logoutRes.status, 200);
            assert.equal((await tempClient.json("/api/auth/me")).res.status, 401);
        });

        // 2. Admin Master Data & Schedule Conflict Detection
        await testCase("E2E-ADM-01", "Admin Master", "Admin creates Faculty, Study Program, Lecturers, Student, Courses with Prerequisite, and Class Offerings", async () => {
            const { body: periodsBody } = await admin.json("/api/admin/periods");
            const activePeriod = periodsBody.data.find((p) => p.is_active);
            assert.ok(activePeriod, "Active academic period must exist");
            created.activePeriodId = activePeriod.id;

            const facCode = `E2EF${RUN_TAG}`;
            const facRes = await admin.json("/api/admin/faculties", {
                method: "POST",
                body: JSON.stringify({ code: facCode, name: `Fakultas Uji E2E ${RUN_TAG}` }),
            });
            assert.equal(facRes.res.status, 201);
            created.facultyId = facRes.body.data.id;

            const dupFacRes = await admin.json("/api/admin/faculties", {
                method: "POST",
                body: JSON.stringify({ code: facCode, name: "Duplikat Fakultas" }),
            });
            assert.equal(dupFacRes.res.status, 409);

            const prodiRes = await admin.json("/api/admin/study-programs", {
                method: "POST",
                body: JSON.stringify({
                    facultyId: created.facultyId,
                    code: `E2EP${RUN_TAG}`,
                    name: `Prodi Uji ${RUN_TAG}`,
                    degreeLevel: "S1",
                }),
            });
            assert.equal(prodiRes.res.status, 201);
            created.studyProgramId = prodiRes.body.data.id;

            const lec1Res = await admin.json("/api/admin/lecturers", {
                method: "POST",
                body: JSON.stringify({
                    email: `e2e.lec1.${RUN_TAG.toLowerCase()}@kampusync.ac.id`,
                    password: "Kampusync123!",
                    nidn: `991${RUN_TAG}`,
                    fullName: `Dosen Uji Satu ${RUN_TAG}`,
                }),
            });
            assert.equal(lec1Res.res.status, 201);
            created.lecturer1Id = lec1Res.body.data.id;
            created.lecturer1UserId = lec1Res.body.data.user_id;

            const lec2Res = await admin.json("/api/admin/lecturers", {
                method: "POST",
                body: JSON.stringify({
                    email: `e2e.lec2.${RUN_TAG.toLowerCase()}@kampusync.ac.id`,
                    password: "Kampusync123!",
                    nidn: `992${RUN_TAG}`,
                    fullName: `Dosen Uji Dua ${RUN_TAG}`,
                }),
            });
            assert.equal(lec2Res.res.status, 201);
            created.lecturer2Id = lec2Res.body.data.id;
            created.lecturer2UserId = lec2Res.body.data.user_id;

            const stuRes = await admin.json("/api/admin/students", {
                method: "POST",
                body: JSON.stringify({
                    email: `e2e.stu.${RUN_TAG.toLowerCase()}@student.kampusync.ac.id`,
                    password: "Kampusync123!",
                    nim: `88${RUN_TAG}`,
                    fullName: `Mahasiswa Uji ${RUN_TAG}`,
                    studyProgramId: created.studyProgramId,
                    advisorLecturerId: created.lecturer1Id,
                    entryYear: 2026,
                }),
            });
            assert.equal(stuRes.res.status, 201);
            created.studentId = stuRes.body.data.id;
            created.studentUserId = stuRes.body.data.user_id;

            const c1Res = await admin.json("/api/admin/courses", {
                method: "POST",
                body: JSON.stringify({
                    studyProgramId: created.studyProgramId,
                    code: `E2E101`,
                    name: `Pengantar Uji Sistem ${RUN_TAG}`,
                    credits: 3,
                    recommendedSemester: 1,
                }),
            });
            assert.equal(c1Res.res.status, 201);
            created.course1Id = c1Res.body.data.id;

            const c2Res = await admin.json("/api/admin/courses", {
                method: "POST",
                body: JSON.stringify({
                    studyProgramId: created.studyProgramId,
                    code: `E2E201`,
                    name: `Uji Lanjut ${RUN_TAG}`,
                    credits: 3,
                    recommendedSemester: 2,
                    prerequisiteIds: [created.course1Id],
                }),
            });
            assert.equal(c2Res.res.status, 201);
            created.course2Id = c2Res.body.data.id;

            const c3Res = await admin.json("/api/admin/courses", {
                method: "POST",
                body: JSON.stringify({
                    studyProgramId: created.studyProgramId,
                    code: `E2E301`,
                    name: `Uji Bentrok ${RUN_TAG}`,
                    credits: 3,
                    recommendedSemester: 2,
                }),
            });
            assert.equal(c3Res.res.status, 201);
            created.course3Id = c3Res.body.data.id;

            const off1 = await admin.json("/api/admin/classes", {
                method: "POST",
                body: JSON.stringify({
                    courseId: created.course1Id,
                    lecturerId: created.lecturer1Id,
                    academicPeriodId: created.activePeriodId,
                    classCode: "A",
                    capacity: 25,
                }),
            });
            assert.equal(off1.res.status, 201);
            created.offering1Id = off1.body.data.id;

            const off2 = await admin.json("/api/admin/classes", {
                method: "POST",
                body: JSON.stringify({
                    courseId: created.course2Id,
                    lecturerId: created.lecturer1Id,
                    academicPeriodId: created.activePeriodId,
                    classCode: "A",
                    capacity: 25,
                }),
            });
            assert.equal(off2.res.status, 201);
            created.offering2Id = off2.body.data.id;

            const off3 = await admin.json("/api/admin/classes", {
                method: "POST",
                body: JSON.stringify({
                    courseId: created.course3Id,
                    lecturerId: created.lecturer2Id,
                    academicPeriodId: created.activePeriodId,
                    classCode: "A",
                    capacity: 25,
                }),
            });
            assert.equal(off3.res.status, 201);
            created.offering3Id = off3.body.data.id;
        });

        await testCase("E2E-SCH-01", "Schedules", "Schedule creation detects room, lecturer, and class overlap while allowing touching slots", async () => {
            const room1 = `E2E-ROOM-1-${RUN_TAG}`;
            const room2 = `E2E-ROOM-2-${RUN_TAG}`;

            const slot1 = await admin.json("/api/admin/schedules", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    dayOfWeek: 6,
                    startTime: "08:00",
                    endTime: "10:00",
                    room: room1,
                }),
            });
            assert.equal(slot1.res.status, 201);
            created.scheduleIds.push(slot1.body.data.id);

            const roomConflict = await admin.json("/api/admin/schedules", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering3Id,
                    dayOfWeek: 6,
                    startTime: "09:00",
                    endTime: "11:00",
                    room: room1,
                }),
            });
            assert.equal(roomConflict.res.status, 409);
            assert.equal(roomConflict.body.code, "ROOM_SCHEDULE_CONFLICT");

            const lecturerConflict = await admin.json("/api/admin/schedules", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering2Id,
                    dayOfWeek: 6,
                    startTime: "09:00",
                    endTime: "11:00",
                    room: room2,
                }),
            });
            assert.equal(lecturerConflict.res.status, 409);
            assert.equal(lecturerConflict.body.code, "LECTURER_SCHEDULE_CONFLICT");

            const classConflict = await admin.json("/api/admin/schedules", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    dayOfWeek: 6,
                    startTime: "08:30",
                    endTime: "09:30",
                    room: room2,
                }),
            });
            assert.equal(classConflict.res.status, 409);
            assert.equal(classConflict.body.code, "CLASS_SCHEDULE_CONFLICT");

            const touchingOk = await admin.json("/api/admin/schedules", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering2Id,
                    dayOfWeek: 6,
                    startTime: "10:00",
                    endTime: "12:00",
                    room: room1,
                }),
            });
            assert.equal(touchingOk.res.status, 201);
            created.scheduleIds.push(touchingOk.body.data.id);

            const overlappingStudentTestSlot = await admin.json("/api/admin/schedules", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering3Id,
                    dayOfWeek: 6,
                    startTime: "09:00",
                    endTime: "11:00",
                    room: room2,
                }),
            });
            assert.equal(overlappingStudentTestSlot.res.status, 201);
            created.scheduleIds.push(overlappingStudentTestSlot.body.data.id);
        });

        // 3. Student KRS & Lecturer Perwalian
        await testCase("E2E-KRS-01", "Student KRS", "Student KRS rejects unmet prerequisites and schedule conflicts, then allows draft & submit", async () => {
            const stuLogin = await e2eStu.json("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ identifier: `88${RUN_TAG}`, password: "Kampusync123!" }),
            });
            assert.equal(stuLogin.res.status, 200);

            const prereqFail = await e2eStu.json("/api/student/krs", {
                method: "POST",
                body: JSON.stringify({
                    mode: "SUBMITTED",
                    academicPeriodId: created.activePeriodId,
                    classOfferingIds: [created.offering2Id],
                }),
            });
            assert.equal(prereqFail.res.status, 400);
            assert.equal(prereqFail.body.code, "PREREQUISITE_NOT_MET");

            const conflictFail = await e2eStu.json("/api/student/krs", {
                method: "POST",
                body: JSON.stringify({
                    mode: "SUBMITTED",
                    academicPeriodId: created.activePeriodId,
                    classOfferingIds: [created.offering1Id, created.offering3Id],
                }),
            });
            assert.equal(conflictFail.res.status, 400);
            assert.equal(conflictFail.body.code, "SCHEDULE_CONFLICT");

            const draftOk = await e2eStu.json("/api/student/krs", {
                method: "POST",
                body: JSON.stringify({
                    mode: "DRAFT",
                    academicPeriodId: created.activePeriodId,
                    classOfferingIds: [created.offering1Id],
                }),
            });
            assert.equal(draftOk.res.status, 200);
            created.studyPlanId = draftOk.body.data.id;

            const submitOk = await e2eStu.json("/api/student/krs", {
                method: "POST",
                body: JSON.stringify({
                    mode: "SUBMITTED",
                    academicPeriodId: created.activePeriodId,
                    classOfferingIds: [created.offering1Id],
                }),
            });
            assert.equal(submitOk.res.status, 200);
            assert.equal(submitOk.body.data.status, "SUBMITTED");

            const lockedRes = await e2eStu.json("/api/student/krs", {
                method: "POST",
                body: JSON.stringify({
                    mode: "DRAFT",
                    academicPeriodId: created.activePeriodId,
                    classOfferingIds: [created.offering1Id],
                }),
            });
            assert.equal(lockedRes.res.status, 409);
            assert.equal(lockedRes.body.code, "KRS_LOCKED");
        });

        await testCase("E2E-PERW-01", "Perwalian", "Non-advisor lecturer blocked (403); assigned advisor rejects with reason, student re-submits, advisor approves + notifies", async () => {
            await e2eLec2.json("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ identifier: `992${RUN_TAG}`, password: "Kampusync123!" }),
            });
            const nonAdvisorRes = await e2eLec2.json(`/api/lecturer/perwalian/${created.studyPlanId}`, {
                method: "POST",
                body: JSON.stringify({ decision: "APPROVED" }),
            });
            assert.equal(nonAdvisorRes.res.status, 403);

            await e2eLec1.json("/api/auth/login", {
                method: "POST",
                body: JSON.stringify({ identifier: `991${RUN_TAG}`, password: "Kampusync123!" }),
            });

            const notifRes = await e2eLec1.json("/api/notifications");
            assert.equal(notifRes.res.status, 200);
            assert.ok(notifRes.body.data.items.some((n) => n.title.includes("KRS Baru")));

            const badReject = await e2eLec1.json(`/api/lecturer/perwalian/${created.studyPlanId}`, {
                method: "POST",
                body: JSON.stringify({ decision: "REJECTED", reason: "ok" }),
            });
            assert.equal(badReject.res.status, 400);

            const rejectOk = await e2eLec1.json(`/api/lecturer/perwalian/${created.studyPlanId}`, {
                method: "POST",
                body: JSON.stringify({ decision: "REJECTED", reason: "Perlu revisi rencana mata kuliah uji." }),
            });
            assert.equal(rejectOk.res.status, 200);
            assert.equal(rejectOk.body.data.status, "REJECTED");

            const resubmitOk = await e2eStu.json("/api/student/krs", {
                method: "POST",
                body: JSON.stringify({
                    mode: "SUBMITTED",
                    academicPeriodId: created.activePeriodId,
                    classOfferingIds: [created.offering1Id],
                }),
            });
            assert.equal(resubmitOk.res.status, 200);

            const approveOk = await e2eLec1.json(`/api/lecturer/perwalian/${created.studyPlanId}`, {
                method: "POST",
                body: JSON.stringify({ decision: "APPROVED", reason: "Sudah sesuai." }),
            });
            assert.equal(approveOk.res.status, 200);
            assert.equal(approveOk.body.data.status, "APPROVED");

            const stuNotif = await e2eStu.json("/api/notifications");
            assert.ok(stuNotif.body.data.items.some((n) => n.title.includes("Disetujui")));
        });

        // 4. Attendance (Manual + QR + Guards)
        await testCase("E2E-ATT-01", "Attendance", "Lecturer creates manual & QR sessions, checks ownership, student checks in once, duplicate & non-enrolled rejected", async () => {
            const unowned = await e2eLec2.json("/api/lecturer/attendance/sessions", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    meetingNumber: 1,
                    topic: "Tidak berhak",
                    method: "MANUAL",
                }),
            });
            assert.equal(unowned.res.status, 403);

            const manualSess = await e2eLec1.json("/api/lecturer/attendance/sessions", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    meetingNumber: 1,
                    topic: "Pertemuan Manual Uji",
                    method: "MANUAL",
                }),
            });
            assert.equal(manualSess.res.status, 201);
            created.sessionIds.push(manualSess.body.data.session.id);

            const manualSave = await e2eLec1.json(`/api/lecturer/attendance/sessions/${manualSess.body.data.session.id}`, {
                method: "POST",
                body: JSON.stringify({
                    entries: [{ studentId: created.studentId, status: "PRESENT" }],
                }),
            });
            assert.equal(manualSave.res.status, 200);
            assert.equal(manualSave.body.data.savedCount, 1);

            const qrSess = await e2eLec1.json("/api/lecturer/attendance/sessions", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    meetingNumber: 2,
                    topic: "Pertemuan QR Uji",
                    method: "QR",
                    durationMinutes: 15,
                }),
            });
            assert.equal(qrSess.res.status, 201);
            const qrSessionId = qrSess.body.data.session.id;
            const fallbackCode = qrSess.body.data.fallbackCode;
            created.sessionIds.push(qrSessionId);

            const dupMeeting = await e2eLec1.json("/api/lecturer/attendance/sessions", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    meetingNumber: 2,
                    method: "QR",
                }),
            });
            assert.equal(dupMeeting.res.status, 409);

            const wrongCode = await e2eStu.json("/api/student/attendance/checkin", {
                method: "POST",
                body: JSON.stringify({ sessionId: qrSessionId, tokenOrCode: "000000" }),
            });
            assert.equal(wrongCode.res.status, 400);

            const nonEnrolled = await demoStudent.json("/api/student/attendance/checkin", {
                method: "POST",
                body: JSON.stringify({ sessionId: qrSessionId, tokenOrCode: fallbackCode }),
            });
            assert.equal(nonEnrolled.res.status, 403);
            assert.equal(nonEnrolled.body.code, "NOT_ENROLLED");

            const validCheckIn = await e2eStu.json("/api/student/attendance/checkin", {
                method: "POST",
                body: JSON.stringify({ sessionId: qrSessionId, tokenOrCode: fallbackCode.toLowerCase() }),
            });
            assert.equal(validCheckIn.res.status, 201);

            const duplicateCheckIn = await e2eStu.json("/api/student/attendance/checkin", {
                method: "POST",
                body: JSON.stringify({ sessionId: qrSessionId, tokenOrCode: fallbackCode }),
            });
            assert.equal(duplicateCheckIn.res.status, 409);
            assert.equal(duplicateCheckIn.body.code, "DUPLICATE_ATTENDANCE");

            const rotateRes = await e2eLec1.json(`/api/lecturer/attendance/sessions/${qrSessionId}`, {
                method: "PATCH",
                body: JSON.stringify({ action: "rotate_qr" }),
            });
            assert.equal(rotateRes.res.status, 200);

            const closeRes = await e2eLec1.json(`/api/lecturer/attendance/sessions/${qrSessionId}`, {
                method: "PATCH",
                body: JSON.stringify({ action: "close" }),
            });
            assert.equal(closeRes.res.status, 200);
        });

        // 5. Grades, Publish, Audit, Lock & KHS
        await testCase("E2E-GRD-01", "Grades & KHS", "Grade components, weighted scores, publish visibility in KHS, post-publish audit reason, and lock enforcement", async () => {
            const badWeight = await e2eLec1.json("/api/lecturer/grades/components", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    components: [
                        { name: "Tugas", weight: 60 },
                        { name: "UAS", weight: 60 },
                    ],
                }),
            });
            assert.equal(badWeight.res.status, 400);

            const compOk = await e2eLec1.json("/api/lecturer/grades/components", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    components: [
                        { name: "Tugas", weight: 40 },
                        { name: "UAS", weight: 60 },
                    ],
                }),
            });
            assert.equal(compOk.res.status, 200);
            const [cTugas, cUas] = compOk.body.data;

            const scoreOk = await e2eLec1.json("/api/lecturer/grades/scores", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    entries: [{ studentId: created.studentId, scores: { [cTugas.id]: 90, [cUas.id]: 85 } }],
                }),
            });
            assert.equal(scoreOk.res.status, 200);

            const draftGradesPage = await (await e2eStu.fetch("/student/grades")).text();
            assert.doesNotMatch(draftGradesPage, /87\.00/);

            const pubRes = await e2eLec1.json("/api/lecturer/grades/publish", {
                method: "POST",
                body: JSON.stringify({ classOfferingId: created.offering1Id, lock: false }),
            });
            assert.equal(pubRes.res.status, 200);
            assert.equal(pubRes.body.data.status, "PUBLISHED");

            const publishedKhsPage = await (await e2eStu.fetch("/student/khs")).text();
            assert.match(publishedKhsPage, /87\.00/);
            assert.match(publishedKhsPage, /4\.00/);

            const noReasonEdit = await e2eLec1.json("/api/lecturer/grades/scores", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    entries: [{ studentId: created.studentId, scores: { [cTugas.id]: 75, [cUas.id]: 75 } }],
                }),
            });
            assert.equal(noReasonEdit.res.status, 400);

            const auditedEdit = await e2eLec1.json("/api/lecturer/grades/scores", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    reason: "Koreksi input nilai UAS E2E",
                    entries: [{ studentId: created.studentId, scores: { [cTugas.id]: 80, [cUas.id]: 80 } }],
                }),
            });
            assert.equal(auditedEdit.res.status, 200);

            const lockRes = await e2eLec1.json("/api/lecturer/grades/publish", {
                method: "POST",
                body: JSON.stringify({ classOfferingId: created.offering1Id, lock: true }),
            });
            assert.equal(lockRes.res.status, 200);
            assert.equal(lockRes.body.data.status, "LOCKED");

            const lockedEdit = await e2eLec1.json("/api/lecturer/grades/scores", {
                method: "POST",
                body: JSON.stringify({
                    classOfferingId: created.offering1Id,
                    reason: "Coba ubah setelah dikunci",
                    entries: [{ studentId: created.studentId, scores: { [cTugas.id]: 100, [cUas.id]: 100 } }],
                }),
            });
            assert.equal(lockedEdit.res.status, 409);
        });

        // 6. Reports CSV Export & All Portal Pages SSR Smoke Test
        await testCase("E2E-REP-01", "Reports & SSR", "Admin CSV export and all role portal pages render HTTP 200 without server errors", async () => {
            const csvRes = await admin.fetch("/api/admin/reports/export");
            assert.equal(csvRes.status, 200);
            assert.match(csvRes.headers.get("content-type") || "", /text\/csv/);
            const csvText = await csvRes.text();
            assert.match(csvText, /Laporan Statistik Program Studi/);
            assert.match(csvText, /Rekap Presensi Kelas/);

            const adminRoutes = [
                "/admin", "/admin/faculties", "/admin/study-programs", "/admin/students",
                "/admin/lecturers", "/admin/courses", "/admin/periods", "/admin/classes",
                "/admin/schedules", "/admin/krs", "/admin/reports", "/admin/settings",
                "/notifications", "/profile",
            ];
            for (const route of adminRoutes) {
                const res = await admin.fetch(route);
                assert.equal(res.status, 200, `Admin route ${route} returned ${res.status}`);
            }

            const lecturerRoutes = [
                "/lecturer", "/lecturer/classes", "/lecturer/schedule",
                "/lecturer/attendance", "/lecturer/grades", "/lecturer/perwalian",
                `/lecturer/perwalian/${created.studyPlanId}`, "/notifications", "/profile",
            ];
            for (const route of lecturerRoutes) {
                const res = await e2eLec1.fetch(route);
                assert.equal(res.status, 200, `Lecturer route ${route} returned ${res.status}`);
            }

            const studentRoutes = [
                "/student", "/student/krs", "/student/schedule", "/student/attendance",
                "/student/grades", "/student/khs", "/student/calendar", "/student/announcements",
                "/notifications", "/profile",
            ];
            for (const route of studentRoutes) {
                const res = await e2eStu.fetch(route);
                assert.equal(res.status, 200, `Student route ${route} returned ${res.status}`);
            }
        });
    }
    finally {
        // Cleanup all E2E-created database entities in reverse FK dependency order
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            const offeringIds = [created.offering1Id, created.offering2Id, created.offering3Id].filter(Boolean);
            const courseIds = [created.course1Id, created.course2Id, created.course3Id].filter(Boolean);
            const lecturerIds = [created.lecturer1Id, created.lecturer2Id].filter(Boolean);
            const userIds = [created.lecturer1UserId, created.lecturer2UserId, created.studentUserId].filter(Boolean);

            if (offeringIds.length) {
                await client.query(`DELETE FROM grade_change_histories WHERE grade_id IN (SELECT id FROM grades WHERE class_offering_id = ANY($1::uuid[]))`, [offeringIds]);
                await client.query(`DELETE FROM grade_scores WHERE grade_id IN (SELECT id FROM grades WHERE class_offering_id = ANY($1::uuid[]))`, [offeringIds]);
                await client.query(`DELETE FROM grades WHERE class_offering_id = ANY($1::uuid[])`, [offeringIds]);
                await client.query(`DELETE FROM grade_components WHERE class_offering_id = ANY($1::uuid[])`, [offeringIds]);
                await client.query(`DELETE FROM attendance_records WHERE attendance_session_id IN (SELECT id FROM attendance_sessions WHERE class_offering_id = ANY($1::uuid[]))`, [offeringIds]);
                await client.query(`DELETE FROM attendance_sessions WHERE class_offering_id = ANY($1::uuid[])`, [offeringIds]);
                await client.query(`DELETE FROM schedules WHERE class_offering_id = ANY($1::uuid[])`, [offeringIds]);
            }
            if (created.studyPlanId) {
                await client.query(`DELETE FROM krs_approval_histories WHERE study_plan_id = $1`, [created.studyPlanId]);
                await client.query(`DELETE FROM study_plan_details WHERE study_plan_id = $1`, [created.studyPlanId]);
                await client.query(`DELETE FROM study_plans WHERE id = $1`, [created.studyPlanId]);
            }
            if (offeringIds.length) {
                await client.query(`DELETE FROM class_offerings WHERE id = ANY($1::uuid[])`, [offeringIds]);
            }
            if (courseIds.length) {
                await client.query(`DELETE FROM course_prerequisites WHERE course_id = ANY($1::uuid[]) OR prerequisite_course_id = ANY($1::uuid[])`, [courseIds]);
                await client.query(`DELETE FROM courses WHERE id = ANY($1::uuid[])`, [courseIds]);
            }
            if (created.studentId) {
                await client.query(`DELETE FROM students WHERE id = $1`, [created.studentId]);
            }
            if (lecturerIds.length) {
                await client.query(`DELETE FROM lecturers WHERE id = ANY($1::uuid[])`, [lecturerIds]);
            }
            if (created.studyProgramId) {
                await client.query(`DELETE FROM study_programs WHERE id = $1`, [created.studyProgramId]);
            }
            if (created.facultyId) {
                await client.query(`DELETE FROM faculties WHERE id = $1`, [created.facultyId]);
            }
            if (userIds.length) {
                await client.query(`DELETE FROM notifications WHERE user_id = ANY($1::uuid[])`, [userIds]);
                await client.query(`DELETE FROM users WHERE id = ANY($1::uuid[])`, [userIds]);
            }
            await client.query("COMMIT");
            console.log("E2E cleanup completed successfully.");
        }
        catch (cleanupErr) {
            await client.query("ROLLBACK");
            console.error("E2E cleanup failed:", cleanupErr);
        }
        finally {
            client.release();
            await pool.end();
        }
    }

    const passed = results.filter((r) => r.status === "PASS").length;
    const failed = results.filter((r) => r.status === "FAIL").length;
    console.log(`\nE2E Summary: ${passed}/${results.length} passed, ${failed} failed.`);
    if (failed > 0) {
        process.exitCode = 1;
    }
}

main().catch((err) => {
    console.error("E2E runner fatal error:", err);
    process.exit(1);
});
