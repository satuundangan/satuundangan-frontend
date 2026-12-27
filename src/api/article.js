import { apiFetch } from './client'
import { applyArticleOverridesToResponse, applyArticleSeoOverrides } from '../seo/articleOverrides.js'

export const fetchArticles = async (params = {}) => {
  const qs = new URLSearchParams()
  if (params.page) qs.append('page', params.page)
  if (params.limit) qs.append('limit', params.limit)
  if (params.q) qs.append('q', params.q)
  if (params.category) qs.append('category', params.category)
  return applyArticleOverridesToResponse(await apiFetch(`/articles?${qs.toString()}`))
}

export const fetchArticleBySlug = async (slug) => {
  return applyArticleSeoOverrides(await apiFetch(`/articles/${slug}`))
}
