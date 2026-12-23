import app from "./app.js";

const PORT = Number(process.env.USER_SERVICE_PORT) || 3001;

app.listen(PORT, () => {
  console.log(`User Service running on port ${PORT}`);
});