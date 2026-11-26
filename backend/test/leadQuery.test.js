import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_LEAD_PAGE_SIZE,
  MAX_LEAD_OFFSET,
  MAX_LEAD_PAGE_SIZE,
  parseLeadListQuery,
} from "../utils/leadQuery.js";

test("uses bounded defaults and preserves pipeline ordering", () => {
  const result = parseLeadListQuery({});

  assert.equal(result.page, 1);
  assert.equal(result.limit, DEFAULT_LEAD_PAGE_SIZE);
  assert.equal(result.skip, 0);
  assert.deepEqual(result.sort, { order: 1, createdAt: -1, _id: -1 });
  assert.equal(result.includeSummary, true);
});

test("parses filters, sorting, summary option, and escapes search input", () => {
  const result = parseLeadListQuery({
    page: "3",
    limit: "50",
    status: "Won",
    priority: "High",
    source: "Referral",
    search: "Acme.*",
    sortBy: "value",
    sortOrder: "asc",
    includeSummary: "false",
  });

  assert.equal(result.skip, 100);
  assert.deepEqual(result.sort, { value: 1, _id: 1 });
  assert.equal(result.filter.status, "Won");
  assert.equal(result.filter.priority, "High");
  assert.equal(result.filter.source, "Referral");
  assert.equal(result.filter.$or[0].name.source, "Acme\\.\\*");
  assert.equal(result.includeSummary, false);
});

test("rejects malformed or excessively large pagination and query values", () => {
  const invalidQueries = [
    { page: "0" },
    { limit: String(MAX_LEAD_PAGE_SIZE + 1) },
    { page: String(Math.floor(MAX_LEAD_OFFSET / DEFAULT_LEAD_PAGE_SIZE) + 2) },
    { status: "Unknown" },
    { sortBy: "password" },
    { search: "x".repeat(101) },
    { includeSummary: "yes" },
  ];

  for (const query of invalidQueries) {
    assert.throws(() => parseLeadListQuery(query), { statusCode: 400 });
  }
});
