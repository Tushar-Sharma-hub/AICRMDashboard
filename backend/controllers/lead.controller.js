import { LEAD_STATUSES, Lead } from "../models/Lead.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { parseLeadListQuery } from "../utils/leadQuery.js";

export const getLeads = asyncHandler(async (req, res) => {
  const { page, limit, skip, filter: queryFilter, sort, includeSummary } =
    parseLeadListQuery(req.query);
  const filter = { ...queryFilter, owner: req.user._id };

  const [leads, total, groupedStages] = await Promise.all([
    Lead.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Lead.countDocuments(filter),
    includeSummary
      ? Lead.aggregate([
          { $match: { owner: req.user._id } },
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
              value: { $sum: { $ifNull: ["$value", 0] } },
            },
          },
        ])
      : Promise.resolve(null),
  ]);

  const response = {
    success: true,
    count: total,
    leads,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };

  if (groupedStages) {
    const stageCounts = { All: 0 };
    LEAD_STATUSES.forEach((status) => {
      stageCounts[status] = 0;
    });

    let totalValue = 0;
    let openPipelineValue = 0;
    let wonValue = 0;

    for (const stage of groupedStages) {
      stageCounts[stage._id] = stage.count;
      stageCounts.All += stage.count;
      totalValue += stage.value;

      if (stage._id === "Won") wonValue = stage.value;
      if (stage._id !== "Won" && stage._id !== "Lost") {
        openPipelineValue += stage.value;
      }
    }

    response.summary = {
      totalLeads: stageCounts.All,
      stageCounts,
      openPipelineValue,
      wonValue,
      averageDealSize: stageCounts.All
        ? Math.round(totalValue / stageCounts.All)
        : 0,
    };
  }

  res.json(response);
});

export const getLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findOne({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!lead) throw new ApiError(404, "Lead not found");

  res.json({ success: true, lead });
});

export const createLead = asyncHandler(async (req, res) => {
  const lead = await Lead.create({
    ...req.body,
    owner: req.user._id,
  });

  res.status(201).json({ success: true, lead });
});

export const updateLead = asyncHandler(async (req, res) => {
  const { owner, ...updates } = req.body;

  const lead = await Lead.findOneAndUpdate(
    {
      _id: req.params.id,
      owner: req.user._id,
    },
    updates,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!lead) throw new ApiError(404, "Lead not found");

  res.json({ success: true, lead });
});

export const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findOneAndDelete({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!lead) throw new ApiError(404, "Lead not found");

  res.json({
    success: true,
    message: "Lead deleted",
  });
});

export const reorderLeads = asyncHandler(async (req, res) => {
  const { updates } = req.body;

  if (!Array.isArray(updates)) {
    throw new ApiError(400, "updates must be an array");
  }

  await Promise.all(
    updates.map((u) =>
      Lead.updateOne(
        { _id: u.id, owner: req.user._id },
        {
          $set: {
            status: u.status,
            order: u.order,
          },
        }
      )
    )
  );

  res.json({
    success: true,
    message: "Pipeline updated",
  });
});