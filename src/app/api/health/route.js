import { checkDatabaseConnection } from "@/lib/db/pool";
import { jsonError, jsonOk } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const database = await checkDatabaseConnection();
        return jsonOk({ database });
    }
    catch (error) {
        return jsonError(error);
    }
}
