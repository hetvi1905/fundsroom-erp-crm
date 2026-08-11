import { Request, Response } from "express";
import prisma from "../prismaClient";

export const getCustomers = async (req: Request, res: Response) => {
  try {
    const customers = await prisma.customer.findMany({
      orderBy: { createdAt: "desc" }
    });
    res.json({ success: true, data: customers });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching customers" });
  }
};

export const getCustomerById = async (req: Request, res: Response): Promise<void> => {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        challans: true
      }
    });
    if (!customer) {
      res.status(404).json({ success: false, message: "Customer not found" });
      return;
    }
    res.json({ success: true, data: customer });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching customer" });
  }
};

export const createCustomer = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const customer = await prisma.customer.create({
      data: {
        name: data.name,
        mobile: data.mobile,
        email: data.email,
        businessName: data.businessName,
        gstNumber: data.gstNumber,
        type: data.type,
        address: data.address,
        status: data.status,
        notes: data.notes,
        followUpDate: data.followUpDate ? new Date(data.followUpDate) : null
      }
    });
    res.status(201).json({ success: true, data: customer });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error creating customer" });
  }
};

export const updateCustomer = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const customer = await prisma.customer.update({
      where: { id: Number(req.params.id) },
      data: {
        name: data.name,
        mobile: data.mobile,
        email: data.email,
        businessName: data.businessName,
        gstNumber: data.gstNumber,
        type: data.type,
        address: data.address,
        status: data.status,
        notes: data.notes,
        followUpDate: data.followUpDate ? new Date(data.followUpDate) : null
      }
    });
    res.json({ success: true, data: customer });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating customer" });
  }
};
