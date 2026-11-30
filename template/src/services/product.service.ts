import mongoose, { FilterQuery } from 'mongoose';
import { Product } from '../models/product.model';
import { Category } from '../models/category.model';
import { HttpError } from '../utils/http-error';
import { buildProductFilter as safeProductFilter } from '../utils/query-builders';
import { parsePagination } from '../utils/pagination';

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

export async function updateProduct(id: string, data: Record<string, unknown>) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'ID inválido.');
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new HttpError(400, 'Payload inválido.');
  const allowed = ['nome', 'descricao', 'preco', 'estoque', 'ativo', 'categoriaId', 'tags', 'estoqueDelta'];
  const keys = Object.keys(data);
  if (keys.length === 0 || keys.some(key => !allowed.includes(key))) throw new HttpError(400, 'Campos de atualização inválidos.');
  if (data.estoqueDelta !== undefined && data.estoque !== undefined) throw new HttpError(400, 'Use estoque ou estoqueDelta, não ambos.');
  if (data.estoqueDelta !== undefined && (!Number.isInteger(data.estoqueDelta) || !Number.isSafeInteger(data.estoqueDelta))) {
    throw new HttpError(400, 'estoqueDelta deve ser inteiro.');
  }
  if (data.categoriaId !== undefined) {
    if (typeof data.categoriaId !== 'string' || !mongoose.isValidObjectId(data.categoriaId)) throw new HttpError(400, 'categoriaId inválido.');
    if (!await Category.exists({ _id: data.categoriaId })) throw new HttpError(400, 'Categoria não encontrada.');
  }
  const { estoqueDelta, ...set } = data;
  const update: Record<string, unknown> = {};
  if (Object.keys(set).length) update.$set = set;
  if (estoqueDelta !== undefined) update.$inc = { estoque: estoqueDelta };
  const filter: FilterQuery<unknown> = { _id: id };
  if (typeof estoqueDelta === 'number' && estoqueDelta < 0) filter.estoque = { $gte: -estoqueDelta };
  try {
    const product = await Product.findOneAndUpdate(filter, update, { new: true, runValidators: true });
    if (product) return product;
    if (await Product.exists({ _id: id })) throw new HttpError(400, 'Estoque insuficiente.');
    throw new HttpError(404, 'Produto não encontrado.');
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) throw new HttpError(400, 'Dados do produto inválidos.');
    throw error;
  }
}
export async function deleteProduct(id: string) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'ID inválido.');
  const product = await Product.findByIdAndUpdate(id, { $set: { ativo: false } }, { new: true, runValidators: true });
  if (!product) throw new HttpError(404, 'Produto não encontrado.');
  return product;
}

export async function listProducts(query: Record<string, unknown>) {
  const filter = buildProductFilter(query);
  const { page, limit, skip } = parsePagination(query.page, query.limit);
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

export async function stockByCategory() {
  return Product.aggregate([
    { $match: { ativo: true } },
    { $group: {
      _id: '$categoriaId',
      quantidadeProdutos: { $sum: 1 },
      unidadesEmEstoque: { $sum: '$estoque' },
      valorTotalEmEstoque: { $sum: { $multiply: ['$preco', '$estoque'] } },
    } },
    { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'categoria' } },
    { $unwind: '$categoria' },
    { $project: {
      _id: 0,
      categoriaId: '$_id',
      categoria: '$categoria.nome',
      quantidadeProdutos: 1,
      unidadesEmEstoque: 1,
      valorTotalEmEstoque: { $round: ['$valorTotalEmEstoque', 2] },
    } },
    { $sort: { categoria: 1, categoriaId: 1 } },
  ]);
}
