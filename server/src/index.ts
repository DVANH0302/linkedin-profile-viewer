import { createApp } from "./app";

// The hosting service chooses the port in production.
const port = Number(process.env.PORT ?? 3000);

createApp().listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
