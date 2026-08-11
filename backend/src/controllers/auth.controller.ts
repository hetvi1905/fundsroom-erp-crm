import { Request, Response } from "express";
import { loginUser } from "../services/auth.service";

export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({
        success: false,
        message: "Username and password are required"
      });
      return;
    }

    const result = await loginUser(username, password);

    if (!result) {
      res.status(401).json({
        success: false,
        message: "Invalid username or password"
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to process login"
    });
  }
};