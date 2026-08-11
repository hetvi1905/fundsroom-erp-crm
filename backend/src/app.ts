import customerRoutes from "./routes/customer.route";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.route";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Fundsroom ERP CRM API is running"
  });
});

import productRoutes from "./routes/product.route";
import challanRoutes from "./routes/challan.route";

app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/products", productRoutes);
app.use("/api/challans", challanRoutes);

export default app;