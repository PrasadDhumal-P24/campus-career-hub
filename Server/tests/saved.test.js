const { app, request, connect, disconnect, clearDatabase, registerUser, validOpportunity } = require("./helpers");

beforeAll(connect);
afterAll(disconnect);
beforeEach(clearDatabase);

async function setup() {
    const recruiter = await registerUser("recruiter");
    const student = await registerUser("student");
    const { body } = await request(app).post("/api/opportunities").set("Authorization", recruiter.auth).send(validOpportunity());
    return { recruiter, student, id: body.opportunity._id };
}

describe("saved opportunities", () => {
    test("are private to students", async () => {
        const { recruiter, id } = await setup();
        expect((await request(app).get("/api/saved")).status).toBe(401);
        expect((await request(app).post(`/api/saved/${id}`).set("Authorization", recruiter.auth)).status).toBe(403);
    });

    test("can be saved twice without duplicates, listed and removed", async () => {
        const { student, id } = await setup();
        const save = () => request(app).post(`/api/saved/${id}`).set("Authorization", student.auth);

        expect((await save()).status).toBe(201);
        expect((await save()).status).toBe(201);

        const ids = await request(app).get("/api/saved/ids").set("Authorization", student.auth);
        expect(ids.body.ids).toEqual([id]);

        const list = await request(app).get("/api/saved").set("Authorization", student.auth);
        expect(list.body.count).toBe(1);
        expect(list.body.opportunities[0].title).toBe("Marketing Intern");

        await request(app).delete(`/api/saved/${id}`).set("Authorization", student.auth);
        expect((await request(app).get("/api/saved/ids").set("Authorization", student.auth)).body.ids).toEqual([]);
    });

    test("students only see their own saved items", async () => {
        const { student, id } = await setup();
        const other = await registerUser("student");
        await request(app).post(`/api/saved/${id}`).set("Authorization", student.auth);
        expect((await request(app).get("/api/saved/ids").set("Authorization", other.auth)).body.ids).toEqual([]);
    });

    test("saving a missing opportunity returns 404", async () => {
        const { student } = await setup();
        const res = await request(app).post(`/api/saved/${"a".repeat(24)}`).set("Authorization", student.auth);
        expect(res.status).toBe(404);
    });

    test("deleting a listing removes it from saved lists", async () => {
        const { recruiter, student, id } = await setup();
        await request(app).post(`/api/saved/${id}`).set("Authorization", student.auth);
        await request(app).delete(`/api/opportunities/${id}`).set("Authorization", recruiter.auth);
        expect((await request(app).get("/api/saved/ids").set("Authorization", student.auth)).body.ids).toEqual([]);
    });
});
