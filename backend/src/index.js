import { config, tekshirish } from "./config.js";
import { prisma } from "./lib/prisma.js";
import { createApp } from "./app.js";

tekshirish();
const app = createApp(prisma);

app.listen(config.port, () => {
  console.log(`Server ishga tushdi: http://localhost:${config.port}`);
});
