/** Data of an API answer, or null when it doesn't exist. Other failures are thrown, so that an outage isn't shown as "page not found". */
export function dataOrNull<T>({ data, error }: { data: T; error: { status: unknown } | null }): NonNullable<T> | null {
    if (!error) return data ?? null;
    if (error.status === 404) return null;
    throw new Error(`API error ${error.status}`);
}
