import mongoose, { FilterQuery } from 'mongoose';
import { Product } from '../models/product.model';
import { Category } from '../models/category.model';
import { HttpError } from '../utils/http-error';
import { buildProductFilter as safeProductFilter } from '../utils/query-builders';

export async function createProduct(data: Record<string, unknown>) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new HttpError(400, 'Payload inválido.');
  const allowed = ['nome', 'descricao', 'preco', 'estoque', 'ativo', 'categoriaId', 'tags'];
  if (Object.keys(data).some(key => !allowed.includes(key))) throw new HttpError(400, 'Campo não permitido.');
  if (typeof data.categoriaId !== 'string' || !mongoose.isValidObjectId(data.categoriaId)) {
    throw new HttpError(400, 'categoriaId inválido.');
  }
  if (!await Category.exists({ _id: data.categoriaId })) throw new HttpError(400, 'Categoria não encontrada.');
  try {
    return await Product.create(data);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
      throw new HttpError(400, 'Dados do produto inválidos.');
    }
    throw error;
  }
}
export async function getProductById(id: string) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'ID inválido.');
  const product = await Product.findById(id);
  if (!product) throw new HttpError(404, 'Produto não encontrado.');
  return product;
}

export function buildProductFilter(query: Record<string, unknown>): FilterQuery<unknown> {
  return safeProductFilter(query);
}

// TODO 4 – ALUNO: implementar update com $set e $inc (quando estoqueDelta for informado).
export async function updateProduct(id: string, data: Record<string, unknown>) {
  throw new Error('TODO 4: usar findByIdAndUpdate com operadores explícitos e runValidators.');
}
export async function deleteProduct(id: string) {
  throw new Error('TODO 4: implementar exclusão ou desativação do produto.');
}

// TODO 5 – ALUNO: implementar paginação, limit máximo 50 e ordenação estável.
export async function listProducts(query: Record<string, unknown>) {
  return Product.find(buildProductFilter(query)).sort({ createdAt: -1, _id: -1 });
}

// TODO 6 – ALUNO: pipeline com $match, $group, $project e $sort.
export async function stockByCategory() {
  throw new Error('TODO 6: implementar aggregation pipeline.');
}
