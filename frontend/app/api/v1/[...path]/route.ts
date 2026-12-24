import { forwardToAccounts } from "@/lib/server/accounts";

export const maxDuration = 60;

type Context = { params: Promise<{ path: string[] }> };

const handle = async (request: Request, { params }: Context) => forwardToAccounts(request, (await params).path.join("/"));

export { handle as GET, handle as POST };
