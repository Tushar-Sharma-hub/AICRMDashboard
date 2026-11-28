import api from "./api";

/* ── Auth ───────────────────────────────────────────────────────────── */
export const authApi = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
  me: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
};

/* ── Leads ──────────────────────────────────────────────────────────── */
const requireLeadPagination = (response) => {
  const pagination = response?.pagination;
  const hasPagination = ["page", "limit", "total", "totalPages"].every(
    (key) => Number.isSafeInteger(pagination?.[key])
  );

  if (!Array.isArray(response?.leads) || !hasPagination) {
    throw new Error(
      "The leads API is missing pagination data. Deploy the backend version that supports paginated leads."
    );
  }

  return response;
};

export const leadsApi = {
<<<<<<< Updated upstream
  list: async (params) =>
    requireLeadPagination(await api.get("/leads", { params })),
  listAll: async (params = {}) => {
    const pageSize = 100;
    const pagesPerBatch = 5;
    const firstPage = requireLeadPagination(
      await api.get("/leads", {
        params: { ...params, page: 1, limit: pageSize, includeSummary: false },
      })
    );
=======
  list: (params) => api.get("/leads", { params }),
  listAll: async (params = {}) => {
    const pageSize = 100;
    const pagesPerBatch = 5;
    const firstPage = await api.get("/leads", {
      params: { ...params, page: 1, limit: pageSize, includeSummary: false },
    });
>>>>>>> Stashed changes
    const leads = [...firstPage.leads];
    const totalPages = firstPage.pagination.totalPages;

    for (let firstPageInBatch = 2; firstPageInBatch <= totalPages; firstPageInBatch += pagesPerBatch) {
      const lastPageInBatch = Math.min(
        firstPageInBatch + pagesPerBatch - 1,
        totalPages
      );
      const pages = await Promise.all(
        Array.from(
          { length: lastPageInBatch - firstPageInBatch + 1 },
          (_, index) =>
<<<<<<< Updated upstream
            api
              .get("/leads", {
                params: {
                  ...params,
                  page: firstPageInBatch + index,
                  limit: pageSize,
                  includeSummary: false,
                },
              })
              .then(requireLeadPagination)
=======
            api.get("/leads", {
              params: {
                ...params,
                page: firstPageInBatch + index,
                limit: pageSize,
                includeSummary: false,
              },
            })
>>>>>>> Stashed changes
        )
      );
      pages.forEach((response) => leads.push(...response.leads));
    }

    return leads;
  },
  get: (id) => api.get(`/leads/${id}`),
  create: (data) => api.post("/leads", data),
  update: (id, data) => api.put(`/leads/${id}`, data),
  remove: (id) => api.delete(`/leads/${id}`),
  reorder: (updates) => api.patch("/leads/reorder", { updates }),
};

/* ── Contacts ───────────────────────────────────────────────────────── */
export const contactsApi = {
  list: (params) => api.get("/contacts", { params }),
  get: (id) => api.get(`/contacts/${id}`),
  create: (data) => api.post("/contacts", data),
  update: (id, data) => api.put(`/contacts/${id}`, data),
  remove: (id) => api.delete(`/contacts/${id}`),
};

/* ── Notes ──────────────────────────────────────────────────────────── */
export const notesApi = {
  list: (params) => api.get("/notes", { params }),
  create: (data) => api.post("/notes", data),
  update: (id, data) => api.put(`/notes/${id}`, data),
  remove: (id) => api.delete(`/notes/${id}`),
};

/* ── Tasks ──────────────────────────────────────────────────────────── */
export const tasksApi = {
  list: (params) => api.get("/tasks", { params }),
  create: (data) => api.post("/tasks", data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  remove: (id) => api.delete(`/tasks/${id}`),
};

/* ── AI ─────────────────────────────────────── */
export const aiApi = {
  status: () => api.get("/ai/status"),
  leadSummary: (data) => api.post("/ai/lead-summary", data),
  generateEmail: (data) => api.post("/ai/generate-email", data),
  salesInsights: (data) => api.post("/ai/sales-insights", data),
};

/* ── Analytics (computed from the in-memory leads, so the dashboard always
      matches the Leads/Pipeline pages) ──────────────────────────────────── */
export const analyticsApi = {
  overview: () => api.get("/analytics/overview"),
};