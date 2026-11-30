import { HttpError } from './http-error';

function positiveInteger(value: unknown, name: string, fallback: number): number {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) throw new HttpError(400, `${name} deve ser inteiro positivo.`);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) throw new HttpError(400, `${name} fora do intervalo permitido.`);
  return parsed;
}

export function parsePagination(pageValue?: unknown, limitValue?: unknown) {
  const page = positiveInteger(pageValue, 'page', 1);
  const limit = Math.min(positiveInteger(limitValue, 'limit', 10), 50);
  const skip = (page - 1) * limit;
  if (!Number.isSafeInteger(skip)) throw new HttpError(400, 'page fora do intervalo permitido.');
  return { page, limit, skip };
}
