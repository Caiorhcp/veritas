import {
  apiErrorSchema,
  credentialsSchema,
  projectInputSchema,
  projectListSchema,
  projectSchema,
  userSchema,
} from "@acme/shared";
import { z } from "zod";

// Montado com os mesmos schemas Zod que as rotas validam; test/openapi.test.ts falha se divergir.
const json = (schema: z.ZodType, io: "input" | "output") => ({
  content: { "application/json": { schema: z.toJSONSchema(schema, { io }) } },
});
const body = (schema: z.ZodType) => ({ required: true, ...json(schema, "input") });
const ok = (schema: z.ZodType, description = "OK") => ({ description, ...json(schema, "output") });
const error = { description: "Error", ...json(apiErrorSchema, "output") };
const noContent = { description: "No content" };
const idParam = [
  { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
];
const publicOp = { security: [] };

export const openApiDocument = {
  openapi: "3.1.0",
  info: { title: "Acme API", version: "1.0.0" },
  components: { securitySchemes: { session: { type: "apiKey", in: "cookie", name: "sid" } } },
  security: [{ session: [] }],
  paths: {
    "/health": { get: { ...publicOp, responses: { 200: { description: "Up" }, 500: error } } },
    "/openapi.json": { get: { ...publicOp, responses: { 200: { description: "This document" } } } },
    "/auth/sign-up": {
      post: {
        ...publicOp,
        requestBody: body(credentialsSchema),
        responses: { 201: ok(userSchema), 409: error, 422: error, 429: error },
      },
    },
    "/auth/sign-in": {
      post: {
        ...publicOp,
        requestBody: body(credentialsSchema),
        responses: { 200: ok(userSchema), 401: error, 422: error, 429: error },
      },
    },
    "/auth/sign-out": { post: { responses: { 204: noContent } } },
    "/auth/me": { get: { responses: { 200: ok(userSchema), 401: error } } },
    "/projects": {
      get: { responses: { 200: ok(projectListSchema), 401: error } },
      post: {
        requestBody: body(projectInputSchema),
        responses: { 201: ok(projectSchema), 401: error, 422: error },
      },
    },
    "/projects/{id}": {
      get: { parameters: idParam, responses: { 200: ok(projectSchema), 404: error } },
      patch: {
        parameters: idParam,
        requestBody: body(projectInputSchema.partial()),
        responses: { 200: ok(projectSchema), 404: error, 422: error },
      },
      delete: { parameters: idParam, responses: { 204: noContent, 404: error } },
    },
  },
};
