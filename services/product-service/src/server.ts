
import app from "./app.js";

const PORT = Number(process.env.PRODUCT_SERVICE_PORT) || 3002;

const server = app.listen(PORT, () => {
  console.log(`Product Service running on port ${PORT}`);
});
