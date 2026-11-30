import { FilterQuery } from 'mongoose';
import { HttpError } from './http-error';

const allowed = new Set(['ativo', 'precoMin', 'precoMax', 'estoqueMax', 'termo', 'modo', 'somenteComDescricao', 'page', 'limit']);

function stringValue(query: Record<string, unknown>, key: string): string | undefined {
  const value = query[key];
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || value.length === 0) throw new HttpError(400, `${key} inválido.`);
  return value;
}

function booleanValue(query: Record<string, unknown>, key: string): boolean | undefined {
  const value = stringValue(query, key);
  if (value === undefined) return undefined;
  if (value !== 'true' && value !== 'false') throw new HttpError(400, `${key} deve ser true ou false.`);
  return value === 'true';
}

function numberValue(query: Record<string, unknown>, key: string): number | undefined {
  const value = stringValue(query, key);
  if (value === undefined) return undefined;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new HttpError(400, `${key} deve ser um número não negativo.`);
  return number;
}

export function buildProductFilter(query: Record<string, unknown>): FilterQuery<unknown> {
  if (Object.keys(query).some(key => !allowed.has(key))) throw new HttpError(400, 'Filtro não permitido.');
  const conditions: FilterQuery<unknown>[] = [];
  const ativo = booleanValue(query, 'ativo');
  if (ativo !== undefined) conditions.push({ ativo });

  const precoMin = numberValue(query, 'precoMin');
  const precoMax = numberValue(query, 'precoMax');
  if (precoMin !== undefined && precoMax !== undefined && precoMin > precoMax) throw new HttpError(400, 'Faixa de preço inválida.');
  const price: Record<string, number> = {};
  if (precoMin !== undefined) price.$gte = precoMin;
  if (precoMax !== undefined) price.$lte = precoMax;
  if (Object.keys(price).length) conditions.push({ preco: price });

  const estoqueMax = numberValue(query, 'estoqueMax');
  if (estoqueMax !== undefined) {
    if (!Number.isInteger(estoqueMax)) throw new HttpError(400, 'estoqueMax deve ser inteiro.');
    conditions.push({ estoque: { $lte: estoqueMax } });
  }

  const termo = stringValue(query, 'termo');
  if (termo !== undefined) {
    if (termo.trim().length === 0 || termo.length > 80) throw new HttpError(400, 'termo deve ter de 1 a 80 caracteres.');
    conditions.push({ nome: { $regex: termo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } });
  }

  const somenteComDescricao = booleanValue(query, 'somenteComDescricao');
  if (somenteComDescricao !== undefined) conditions.push({ descricao: { $exists: somenteComDescricao } });

  const modo = stringValue(query, 'modo');
  if (modo !== undefined && modo !== 'ou' && modo !== 'e') throw new HttpError(400, 'modo deve ser e ou ou.');
  if (conditions.length === 0) return {};
  return modo === 'ou' ? { $or: conditions } : { $and: conditions };
}
