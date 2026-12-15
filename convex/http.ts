import { httpRouter } from "convex/server";
import { auth } from "./auth";

import { handleMcp } from "./mcpHttp";
import { MCP_PATH } from "./mcpKey";

const http = httpRouter();

auth.addHttpRoutes(http);

http.route({ path: MCP_PATH, method: "POST", handler: handleMcp });
http.route({ path: MCP_PATH, method: "GET", handler: handleMcp });
http.route({ path: MCP_PATH, method: "DELETE", handler: handleMcp });

export default http;
