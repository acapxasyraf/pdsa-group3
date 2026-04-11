import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.email("Enter a valid admin email."),
  password: z.string().min(1, "Enter the admin password."),
});
