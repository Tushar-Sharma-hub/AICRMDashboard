import { LEAD_PRIORITIES, LEAD_SOURCES, LEAD_STATUSES } from "../models/Lead.js";
import { ApiError } from "./ApiError.js";

export const DEFAULT_LEAD_PAGE_SIZE = 25;
export const MAX_LEAD_PAGE_SIZE = 100;
export const MAX_LEAD_OFFSET = 100_000;
const MAX_SEARCH_LENGTH = 100;

const SORT_FIELDS = new Set(["createdAt", "name", "order", "updatedAt", "value"]);

const parsePositiveInteger = (value, name, fallback) => {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw new ApiError(400, `${name} must be a positive integer`);
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) {
    throw new ApiError(400, `${name} must be a positive integer`);
  }
  return parsed;
};

const parseEnum = (value, name, allowedValues) => {
  if (value === undefined || value === "") return undefined;
  if (typeof value !== "string" || !allowedValues.includes(value)) {
    throw new ApiError(400, `Invalid ${name}`);
  }
  return value;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const parseLeadListQuery = (query) => {
  const page = parsePositiveInteger(query.page, "page", 1);
  const limit = parsePositiveInteger(
    query.limit,
    "limit",
    DEFAULT_LEAD_PAGE_SIZE
  );

  if (limit > MAX_LEAD_PAGE_SIZE) {
    throw new ApiError(400, `limit cannot exceed ${MAX_LEAD_PAGE_SIZE}`);
  }

  const skip = (page - 1) * limit;
  if (!Number.isSafeInteger(skip) || skip > MAX_LEAD_OFFSET) {
    throw new ApiError(400, "Requested page is too far ahead; refine your filters");
  }

  const status = parseEnum(query.status, "status", LEAD_STATUSES);
  const priority = parseEnum(query.priority, "priority", LEAD_PRIORITIES);
  const source = parseEnum(query.source, "source", LEAD_SOURCES);
  const search = query.search === undefined ? "" : query.search;

  if (typeof search !== "string" || search.length > MAX_SEARCH_LENGTH) {
    throw new ApiError(400, `search cannot exceed ${MAX_SEARCH_LENGTH} characters`);
  }

  const sortBy = query.sortBy === undefined ? "order" : query.sortBy;
  if (typeof sortBy !== "string" || !SORT_FIELDS.has(sortBy)) {
    throw new ApiError(400, "Invalid sortBy");
  }

  const sortOrder = query.sortOrder === undefined ? "desc" : query.sortOrder;
  if (sortOrder !== "asc" && sortOrder !== "desc") {
    throw new ApiError(400, "sortOrder must be asc or desc");
  }

  let includeSummary = true;
  if (query.includeSummary !== undefined) {
    if (query.includeSummary !== "true" && query.includeSummary !== "false") {
      throw new ApiError(400, "includeSummary must be true or false");
    }
    includeSummary = query.includeSummary === "true";
  }

  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (source) filter.source = source;

  const normalizedSearch = search.trim();
  if (normalizedSearch) {
    const expression = new RegExp(escapeRegex(normalizedSearch), "i");
    filter.$or = [
      { name: expression },
      { company: expression },
      { email: expression },
    ];
  }

  const direction = sortOrder === "asc" ? 1 : -1;
  const sort = sortBy === "order" && query.sortOrder === undefined
    ? { order: 1, createdAt: -1, _id: -1 }
    : { [sortBy]: direction, _id: direction };

  return { page, limit, skip, filter, sort, includeSummary };
};
