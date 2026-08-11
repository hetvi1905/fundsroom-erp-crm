import { Request, Response } from "express";
import prisma from "../prismaClient";

export const getChallans = async (req: Request, res: Response) => {
  try {
    const challans = await prisma.challan.findMany({
      include: {
        customer: { select: { name: true, businessName: true } },
        createdBy: { select: { username: true } },
      },
      orderBy: { createdAt: "desc" }
    });
    res.json({ success: true, data: challans });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching challans" });
  }
};

export const getChallanById = async (req: Request, res: Response): Promise<void> => {
  try {
    const challan = await prisma.challan.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        customer: true,
        createdBy: { select: { username: true } },
        items: true
      }
    });
    if (!challan) {
      res.status(404).json({ success: false, message: "Challan not found" });
      return;
    }
    res.json({ success: true, data: challan });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching challan" });
  }
};

export const createChallan = async (req: any, res: Response): Promise<void> => {
  try {
    const { customerId, items, status } = req.body;
    const userId = req.user.id;

    if (!items || items.length === 0) {
      res.status(400).json({ success: false, message: "Challan must have items" });
      return;
    }

    // Generate challan number
    const count = await prisma.challan.count();
    const challanNumber = `CHL-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const totalQuantity = items.reduce((acc: number, item: any) => acc + Number(item.quantity), 0);

    const result = await prisma.$transaction(async (tx) => {
      const challan = await tx.challan.create({
        data: {
          challanNumber,
          customerId: Number(customerId),
          totalQuantity,
          status: status || "DRAFT",
          createdById: userId,
        }
      });

      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: Number(item.productId) } });
        if (!product) throw new Error(`Product ID ${item.productId} not found`);

        if (status === "CONFIRMED") {
          if (product.currentStock < item.quantity) {
            throw new Error(`Insufficient stock for ${product.name}`);
          }
          await tx.product.update({
            where: { id: product.id },
            data: { currentStock: product.currentStock - item.quantity }
          });
          await tx.stockMovement.create({
            data: {
              productId: product.id,
              quantity: item.quantity,
              type: "OUT",
              reason: `Sales Challan ${challanNumber}`,
              createdById: userId
            }
          });
        }

        await tx.challanItem.create({
          data: {
            challanId: challan.id,
            productId: product.id,
            productNameSnapshot: product.name,
            skuSnapshot: product.sku,
            unitPriceSnapshot: product.unitPrice,
            quantity: Number(item.quantity)
          }
        });
      }

      return challan;
    });

    res.status(201).json({ success: true, data: result });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || "Error creating challan" });
  }
};

export const updateChallanStatus = async (req: any, res: Response): Promise<void> => {
  try {
    const challanId = Number(req.params.id);
    const { status } = req.body;
    const userId = req.user.id;

    const challan = await prisma.challan.findUnique({
      where: { id: challanId },
      include: { items: true }
    });

    if (!challan) {
      res.status(404).json({ success: false, message: "Challan not found" });
      return;
    }

    if (challan.status !== "DRAFT" && status === "CONFIRMED") {
      res.status(400).json({ success: false, message: "Only DRAFT challans can be confirmed" });
      return;
    }

    if (status === "CONFIRMED") {
      await prisma.$transaction(async (tx) => {
        await tx.challan.update({
          where: { id: challanId },
          data: { status }
        });

        for (const item of challan.items) {
          const product = await tx.product.findUnique({ where: { id: item.productId } });
          if (!product || product.currentStock < item.quantity) {
            throw new Error(`Insufficient stock for product ID ${item.productId}`);
          }

          await tx.product.update({
            where: { id: product.id },
            data: { currentStock: product.currentStock - item.quantity }
          });
          await tx.stockMovement.create({
            data: {
              productId: product.id,
              quantity: item.quantity,
              type: "OUT",
              reason: `Sales Challan ${challan.challanNumber}`,
              createdById: userId
            }
          });
        }
      });
      res.json({ success: true, message: "Challan confirmed successfully" });
      return;
    }

    if (status === "CANCELLED") {
      await prisma.challan.update({
        where: { id: challanId },
        data: { status }
      });
      res.json({ success: true, message: "Challan cancelled successfully" });
      return;
    }

    res.status(400).json({ success: false, message: "Invalid status update" });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || "Error updating challan status" });
  }
};
