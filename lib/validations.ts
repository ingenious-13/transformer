import { z } from "zod";

export const InquirySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export const ProjectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  tags: z.array(z.string()).default([]),
  image_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  live_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  github_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  featured: z.boolean().default(false),
  order_index: z.number().int().default(0),
});

export const AnalyticsSchema = z.object({
  event_type: z.string().min(1),
  page: z.string().min(1),
  metadata: z.record(z.any()).default({}),
  session_id: z.string().optional(),
});
