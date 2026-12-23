
import express from "express";

const app = express();

app.use(express.json());

const products = [
  { id: 1, name: "Laptop", price: 50000 },
  { id: 2, name: "Smartphone", price: 25000 },
  { id: 3, name: "Headphones", price: 3000 }
];

app.get("/products", (_req, res) => {
  res.status(200).json({
    success: true,
    data: products
  });
});

app.get("/products/:id", (req, res) => {
  const id = Number(req.params.id);

  const product = products.find((p) => p.id === id);

  if (!product) {
    res.status(404).json({
      success: false,
      message: "Product not found"
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: product
  });
});

export default app;
