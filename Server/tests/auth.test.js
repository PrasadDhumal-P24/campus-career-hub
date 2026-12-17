const { app, request, connect, disconnect, clearDatabase, registerUser } = require("./helpers");

beforeAll(connect);
afterAll(disconnect);
beforeEach(clearDatabase);

describe("POST /api/auth/register", () => {
    test("creates a student and returns a token without the password hash", async () => {
        const { status, user, token } = await registerUser("student");
        expect(status).toBe(201);
        expect(token).toBeTruthy();
        expect(user.role).toBe("student");
        expect(user.passwordHash).toBeUndefined();
    });

    test("recruiter needs an organisation", async () => {
        const { status } = await registerUser("recruiter", { organisation: "" });
        expect(status).toBe(400);
    });

    test("rejects weak passwords and bad emails", async () => {
        expect((await registerUser("student", { password: "short" })).status).toBe(400);
        expect((await registerUser("student", { password: "onlyletters" })).status).toBe(400);
        expect((await registerUser("student", { email: "not-an-email" })).status).toBe(400);
    });

    test("rejects an unknown role", async () => {
        expect((await registerUser("student", { role: "admin" })).status).toBe(400);
    });

    test("rejects a duplicate email with 409", async () => {
        await registerUser("student", { email: "same@example.com" });
        const second = await registerUser("student", { email: "SAME@example.com" });
        expect(second.status).toBe(409);
    });
});

describe("POST /api/auth/login", () => {
    test("logs in with correct details", async () => {
        await registerUser("student", { email: "login@example.com" });
        const res = await request(app).post("/api/auth/login").send({ role: "student", email: "login@example.com", password: "password123" });
        expect(res.status).toBe(200);
        expect(res.body.token).toBeTruthy();
    });

    test("uses one generic message for wrong password, unknown email and wrong role", async () => {
        await registerUser("student", { email: "login@example.com" });
        const attempts = [
            { role: "student", email: "login@example.com", password: "wrongpass1" },
            { role: "student", email: "nobody@example.com", password: "password123" },
            { role: "recruiter", email: "login@example.com", password: "password123" }
        ];
        for (const attempt of attempts) {
            const res = await request(app).post("/api/auth/login").send(attempt);
            expect(res.status).toBe(401);
            expect(res.body.message).toBe("Invalid email or password");
        }
    });
});

describe("/api/auth/me", () => {
    test("requires a valid token", async () => {
        expect((await request(app).get("/api/auth/me")).status).toBe(401);
        expect((await request(app).get("/api/auth/me").set("Authorization", "Bearer garbage")).status).toBe(401);
    });

    test("returns and updates the profile", async () => {
        const { auth } = await registerUser("student");
        const me = await request(app).get("/api/auth/me").set("Authorization", auth);
        expect(me.status).toBe(200);

        const updated = await request(app).patch("/api/auth/me").set("Authorization", auth)
            .send({ stream: "BSc Computer Science", city: "Jamner", role: "recruiter", email: "hacker@example.com" });
        expect(updated.status).toBe(200);
        expect(updated.body.user.stream).toBe("BSc Computer Science");
        // role and email cannot be changed through the profile endpoint
        expect(updated.body.user.role).toBe("student");
        expect(updated.body.user.email).not.toBe("hacker@example.com");
    });
});
