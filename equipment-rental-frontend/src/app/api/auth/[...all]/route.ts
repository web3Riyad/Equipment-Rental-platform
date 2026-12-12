import { auth, ensureMongoConnected } from "../../../../../lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const { GET: authGET, POST: authPOST } = toNextJsHandler(auth);

export async function GET(req: Request) {
  await ensureMongoConnected();
  return authGET(req);
}

export async function POST(req: Request) {
  await ensureMongoConnected();
  return authPOST(req);
}
