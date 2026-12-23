import app from "./app.js";

const PORT = Number(process.env.ORDER_SERVICE_PORT) || 3003;

app.listen(PORT, () => {
  console.log(`Order Service running on port ${PORT}`);
});