const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../server");

let mongo;

async function connect() {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
    // Build indexes (e.g. unique email) before tests run
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}

async function disconnect() {
    await mongoose.disconnect();
    await mongo.stop();
}

async function clearDatabase() {
    for (const collection of Object.values(mongoose.connection.collections)) {
        await collection.deleteMany({});
    }
}

let counter = 0;

// Registers a user and returns { token, user, auth } where auth is the Authorization header value
async function registerUser(role, overrides = {}) {
    counter += 1;
    const body = {
        role,
        name: `Test ${role} ${counter}`,
        email: `${role}${counter}@example.com`,
        password: "password123",
        ...(role === "recruiter" ? { organisation: "Test Org" } : {}),
        ...overrides
    };
    const res = await request(app).post("/api/auth/register").send(body);
    return { ...res.body, auth: `Bearer ${res.body.token}`, status: res.status };
}

const validOpportunity = (overrides = {}) => ({
    title: "Marketing Intern",
    company: "Acme",
    type: "Internship",
    location: "Pune",
    ...overrides
});

module.exports = { app, request, connect, disconnect, clearDatabase, registerUser, validOpportunity };
