import { app } from "./app.js";
const port = Number(process.env.API_PORT || 4000);
const server = app.listen(port, () => console.log(`StreamSphere API listening on ${port}`));
process.on("SIGTERM", () => server.close(() => process.exit(0)));
