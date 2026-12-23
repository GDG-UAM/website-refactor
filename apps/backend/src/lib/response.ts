import { getSchemaValidator, type TSchema } from "elysia";
import { Sentry } from "../sentry";

type WithoutNulls<T> = T extends Date
    ? T
    : T extends (infer I)[]
      ? WithoutNulls<I>[]
      : T extends object
        ? { [K in keyof T]: WithoutNulls<Exclude<T[K], null>> }
        : T;

/**
 * Leaves out fields that are null, at any depth. MongoDB stores an undefined field as null, but in our response schemas
 * "optional" means it may be missing, so one null (a removed cover image, for example) made the whole answer an error.
 */
export function withoutNulls<T>(value: T): WithoutNulls<T> {
    if (Array.isArray(value)) return value.map(withoutNulls) as WithoutNulls<T>;
    // Only plain objects: dates, ObjectIds… stay as they are
    if (value === null || typeof value !== "object" || Object.getPrototypeOf(value) !== Object.prototype) return value as WithoutNulls<T>;
    return Object.fromEntries(
        Object.entries(value)
            .filter(([, v]) => v !== null)
            .map(([k, v]) => [k, withoutNulls(v)])
    ) as WithoutNulls<T>;
}

const validators = new WeakMap<TSchema, ReturnType<typeof getSchemaValidator>>();

/**
 * Turns documents into the items of a list response. A document that can't be shown (its mapping fails, or it doesn't fit the
 * schema) is reported and left out, instead of making the whole list fail.
 */
export function validItems<D extends { _id?: unknown }, S extends TSchema>(schema: S, documents: D[], map: (document: D) => unknown): S["static"][] {
    let validator = validators.get(schema);
    if (!validator) validators.set(schema, (validator = getSchemaValidator(schema, { dynamic: true, normalize: "typebox" })));

    return documents.flatMap((document) => {
        let problem: unknown;
        try {
            // Clean takes out the fields that aren't in the schema, as Elysia does with responses
            const item = validator.Clean!(withoutNulls(map(document)));
            if (validator.Check(item)) return [item as S["static"]];
            const error = validator.Errors(item).First();
            problem = `${error?.path}: ${error?.message}`;
        } catch (error) {
            problem = error;
        }
        console.error(`[validItems] Left out ${document._id}:`, problem);
        Sentry.captureMessage(`List item left out: ${document._id}`, { level: "error", extra: { problem: String(problem) } });
        return [];
    });
}
