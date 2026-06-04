import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import createApp from "./setup/app.js";
import { setApp } from "./helpers/testHelper.js";

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  const app = createApp();
  setApp(app);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});
