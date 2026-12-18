process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-with-at-least-16-chars";
// Pin the in-memory MongoDB binary so tests behave the same on every machine.
// Override with: set MONGOMS_VERSION=7.0.14 (Windows) / MONGOMS_VERSION=7.0.14 npm test (Linux, Mac)
process.env.MONGOMS_VERSION = process.env.MONGOMS_VERSION || "7.0.14";
