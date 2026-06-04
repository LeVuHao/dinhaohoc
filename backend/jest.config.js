export default {
  testEnvironment: "node",
  transform: {
    "^.+\\.js$": "babel-jest",
  },
  moduleFileExtensions: ["js", "json", "mjs"],
  testMatch: ["**/__tests__/**/*.test.js"],
  collectCoverageFrom: [
    "src/**/*.js",
    "!src/index.js",
    "!src/utils/seed.js",
  ],
  coverageDirectory: "coverage",
  verbose: true,
  testTimeout: 30000,
  setupFilesAfterEnv: ["./__tests__/jest.setup.js"],
  rootDir: ".",
};
