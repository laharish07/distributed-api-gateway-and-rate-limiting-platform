import express from "express";

const app = express();

app.use(express.json());

const orders = [
  {
    id: 1,
    userId: 101,
    productId: 1,
    quantity: 2,
    status: "PLACED"
  },
  {
    id: 2,
    userId: 102,
    productId: 2,
    quantity: 1,
    status: "SHIPPED"
  }
];

app.get("/orders", (_req, res) => {
  res.status(200).json({
    success: true,
    data: orders
  });
});

app.get("/orders/:id", (req, res) => {
  const id = Number(req.params.id);

  const order = orders.find((item) => item.id === id);

  if (!order) {
    res.status(404).json({
      success: false,
      message: "Order not found"
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: order
  });
});

export default app;