const { app, request, connect, disconnect, clearDatabase, registerUser, validOpportunity } = require("./helpers");

beforeAll(connect);
afterAll(disconnect);
beforeEach(clearDatabase);

const create = (auth, body = validOpportunity()) =>
    request(app).post("/api/opportunities").set("Authorization", auth).send(body);

describe("creating opportunities", () => {
    test("needs a login", async () => {
        const res = await request(app).post("/api/opportunities").send(validOpportunity());
        expect(res.status).toBe(401);
    });

    test("students cannot create", async () => {
        const { auth } = await registerUser("student");
        expect((await create(auth)).status).toBe(403);
    });

    test("recruiters can create and ownership is set by the server", async () => {
        const { auth, user } = await registerUser("recruiter");
        const res = await create(auth, validOpportunity({ createdBy: "000000000000000000000000", isDemo: true }));
        expect(res.status).toBe(201);
        expect(String(res.body.opportunity.createdBy)).toBe(user.id);
        expect(res.body.opportunity.isDemo).toBe(false);
    });

    test("validates input", async () => {
        const { auth } = await registerUser("recruiter");
        expect((await create(auth, validOpportunity({ type: "Gig" }))).status).toBe(400);
        expect((await create(auth, validOpportunity({ link: "javascript:alert(1)" }))).status).toBe(400);
        expect((await create(auth, validOpportunity({ title: { $gt: "" } }))).status).toBe(400);
    });
});

describe("ownership", () => {
    test("only the owner can update or delete", async () => {
        const owner = await registerUser("recruiter");
        const other = await registerUser("recruiter");
        const student = await registerUser("student");
        const { body } = await create(owner.auth);
        const id = body.opportunity._id;

        const patch = (auth) => request(app).patch(`/api/opportunities/${id}`).set("Authorization", auth).send({ title: "New title" });
        const del = (auth) => request(app).delete(`/api/opportunities/${id}`).set("Authorization", auth);

        expect((await patch(other.auth)).status).toBe(403);
        expect((await del(other.auth)).status).toBe(403);
        expect((await patch(student.auth)).status).toBe(403);
        expect((await request(app).delete(`/api/opportunities/${id}`)).status).toBe(401);

        const updated = await patch(owner.auth);
        expect(updated.status).toBe(200);
        expect(updated.body.opportunity.title).toBe("New title");
        expect((await del(owner.auth)).status).toBe(200);
        expect((await request(app).get(`/api/opportunities/${id}`)).status).toBe(404);
    });

    test("empty optional values are removed on update", async () => {
        const { auth } = await registerUser("recruiter");
        const { body } = await create(auth, validOpportunity({ pay: "Rs 8,000" }));
        const res = await request(app).patch(`/api/opportunities/${body.opportunity._id}`).set("Authorization", auth).send({ pay: "" });
        expect(res.status).toBe(200);
        expect(res.body.opportunity.pay).toBeUndefined();
    });

    test("GET /mine returns only the caller's listings", async () => {
        const a = await registerUser("recruiter");
        const b = await registerUser("recruiter");
        await create(a.auth);
        await create(a.auth, validOpportunity({ title: "Second role" }));
        await create(b.auth);
        const res = await request(app).get("/api/opportunities/mine").set("Authorization", a.auth);
        expect(res.body.count).toBe(2);
    });
});

describe("listing, filters and pagination", () => {
    test("paginates and hides the owner id", async () => {
        const { auth } = await registerUser("recruiter");
        for (let i = 1; i <= 5; i += 1) await create(auth, validOpportunity({ title: `Role number ${i}` }));

        const first = await request(app).get("/api/opportunities?limit=2&page=1");
        expect(first.body).toMatchObject({ count: 2, total: 5, page: 1, pages: 3, limit: 2 });
        expect(first.body.opportunities[0].createdBy).toBeUndefined();

        const last = await request(app).get("/api/opportunities?limit=2&page=99");
        expect(last.body.page).toBe(3);
        expect(last.body.count).toBe(1);
    });

    test("filters by type and keyword, and treats special characters as plain text", async () => {
        const { auth } = await registerUser("recruiter");
        await create(auth, validOpportunity({ title: "Content Writer", type: "Part-time", location: "Nashik" }));
        await create(auth, validOpportunity({ title: "Data Intern", type: "Internship", location: "Pune" }));

        expect((await request(app).get("/api/opportunities?type=Part-time")).body.total).toBe(1);
        expect((await request(app).get("/api/opportunities?q=writer")).body.total).toBe(1);
        expect((await request(app).get("/api/opportunities?q=.*")).body.total).toBe(0);
        expect((await request(app).get("/api/opportunities/filters")).body.locations).toEqual(["Nashik", "Pune"]);
    });

    test("rejects malformed ids", async () => {
        expect((await request(app).get("/api/opportunities/123")).status).toBe(400);
    });
});
