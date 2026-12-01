type ImageJson = { url: string; public_id: string } | null;
export const toPublicId = (v: unknown) => (v as ImageJson)?.public_id;
