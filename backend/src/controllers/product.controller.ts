import { Request, Response } from "express";
import prisma from "../prismaClient";

export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" }
    });
    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching products" });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const product = await prisma.product.create({
      data: {
        name: data.name,
        sku: data.sku,
        category: data.category,
        unitPrice: Number(data.unitPrice),
        currentStock: Number(data.currentStock || 0),
        minStockAlert: Number(data.minStockAlert || 10),
        location: data.location
      }
    });
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error creating product" });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const product = await prisma.product.update({
      where: { id: Number(req.params.id) },
      data: {
        name: data.name,
        sku: data.sku,
        category: data.category,
        unitPrice: Number(data.unitPrice),
        minStockAlert: Number(data.minStockAlert),
        location: data.location
      }
    });
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating product" });
  }
};

// Stock movement
export const adjustStock = async (req: any, res: Response): Promise<void> => {
  try {
    const productId = Number(req.params.id);
    const { quantity, reason } = req.body; // quantity can be positive or negative
    const userId = req.user.id;

    if (!quantity || !reason) {
      res.status(400).json({ success: false, message: "Quantity and reason are required" });
      return;
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      res.status(404).json({ success: false, message: "Product not found" });
      return;
    }

    const newStock = product.currentStock + Number(quantity);
    if (newStock < 0) {
      res.status(400).json({ success: false, message: "Stock cannot be negative" });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedProduct = await tx.product.update({
        where: { id: productId },
        data: { currentStock: newStock }
      });

      const movement = await tx.stockMovement.create({
        data: {
          productId,
          quantity: Math.abs(Number(quantity)),
          type: Number(quantity) > 0 ? "IN" : "OUT",
          reason,
          createdById: userId
        }
      });

      return { updatedProduct, movement };
    });

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error adjusting stock" });
  }
};

export const getStockMovements = async (req: Request, res: Response) => {
  try {
    const movements = await prisma.stockMovement.findMany({
      where: { productId: Number(req.params.id) },
      include: {
        createdBy: { select: { username: true } }
      },
      orderBy: { timestamp: "desc" }
    });
    res.json({ success: true, data: movements });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching movements" });
  }
};
