import express from "express";

const app = express();

app.use(express.json());

const users = [
  {
    id: 101,
    name: "Rahul",
    email: "rahul@example.com",
    role: "USER"
  },
  {
    id: 102,
    name: "Priya",
    email: "priya@example.com",
    role: "ADMIN"
  }
];

app.get("/users", (_req, res) => {
  res.status(200).json({
    success: true,
    data: users
  });
});

app.get("/users/:id", (req, res) => {
  const id = Number(req.params.id);

  const user = users.find((item) => item.id === id);

  if (!user) {
    res.status(404).json({
      success: false,
      message: "User not found"
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

export default app;