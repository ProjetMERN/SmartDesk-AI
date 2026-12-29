import Ticket from "../models/ticketModel.js";

import Asset from "../models/assetModel.js";

import Intervention from "../models/interventionModel.js";

export const getDashboard = async (req, res) => {

  const now = new Date();

  const activeStatuses = [
    "open",
    "assigned",
    "in_progress"
  ];

  const completedStatuses = [
    "resolved",
    "closed"
  ];

  const [

    totalTickets,

    activeTickets,

    resolvedTickets,

    overdueTickets,

    totalAssets,

    totalInterventions,

    byStatus,

    byPriority,

    byCategory,

    byAssetStatus,

    slaStatistics,

    topAssets,

    recentTickets

  ] = await Promise.all([

    Ticket.countDocuments(),

    Ticket.countDocuments({
      status: { $in: activeStatuses }
    }),

    Ticket.countDocuments({
      status: { $in: completedStatuses }
    }),

    Ticket.countDocuments({

      status: { $in: activeStatuses },

      dueDate: {
        $type: "date",
        $lt: now
      }

    }),

    Asset.countDocuments(),

    Intervention.countDocuments(),

    Ticket.aggregate([

      {
        $group: {
          _id: "$status",
          value: { $sum: 1 }
        }
      },

      {
        $project: {
          _id: 0,
          name: "$_id",
          value: 1
        }
      }

    ]),

    Ticket.aggregate([

      {
        $group: {
          _id: "$priority",
          value: { $sum: 1 }
        }
      },

      {
        $project: {
          _id: 0,
          name: "$_id",
          value: 1
        }
      }

    ]),

    Ticket.aggregate([

      {
        $group: {
          _id: "$category",
          value: { $sum: 1 }
        }
      },

      {
        $project: {
          _id: 0,
          name: "$_id",
          value: 1
        }
      }

    ]),

    Asset.aggregate([

      {
        $group: {
          _id: "$status",
          value: { $sum: 1 }
        }
      },

      {
        $project: {
          _id: 0,
          name: "$_id",
          value: 1
        }
      }

    ]),

    Ticket.aggregate([

      {
        $match: {

          status: {
            $in: completedStatuses
          },

          dueDate: {
            $type: "date"
          },

          resolvedAt: {
            $type: "date"
          }
        }
      },

      {
        $group: {

          _id: null,

          measured: {
            $sum: 1
          },

          respected: {

            $sum: {

              $cond: [

                {
                  $lte: [
                    "$resolvedAt",
                    "$dueDate"
                  ]
                },

                1,

                0
              ]
            }
          },

          avgResolutionHours: {

            $avg: {

              $divide: [

                {
                  $subtract: [
                    "$resolvedAt",
                    "$createdAt"
                  ]
                },

                3600000
              ]
            }
          }
        }
      }

    ]),

    Ticket.aggregate([

      {
        $group: {
          _id: "$asset",
          value: { $sum: 1 }
        }
      },

      {
        $sort: {
          value: -1
        }
      },

      {
        $limit: 5
      },

      {
        $lookup: {

          from: Asset.collection.name,

          localField: "_id",

          foreignField: "_id",

          as: "equipment"
        }
      },

      {
        $unwind: "$equipment"
      },

      {
        $project: {

          _id: 0,

          name: "$equipment.name",

          value: 1
        }
      }

    ]),

    Ticket.find()

      .select("title priority status dueDate")

      .populate("asset", "name")

      .sort({ createdAt: -1 })

      .limit(5)
  ]);

  const sla = slaStatistics[0];

  const resolutionRate = totalTickets > 0

    ? Number(
        (
          resolvedTickets / totalTickets * 100
        ).toFixed(1)
      )

    : 0;

  const slaRate = sla?.measured > 0

    ? Number(
        (
          sla.respected /
          sla.measured * 100
        ).toFixed(1)
      )

    : null;

  const avgResolutionHours =
    sla?.avgResolutionHours == null

      ? null

      : Number(
          sla.avgResolutionHours.toFixed(2)
        );

  res.status(200).json({

    kpis: {

      totalTickets,

      activeTickets,

      resolvedTickets,

      overdueTickets,

      totalAssets,

      totalInterventions,

      resolutionRate,

      slaRate,

      measuredResolvedTickets:
        sla?.measured || 0,

      avgResolutionHours
    },

    byStatus,

    byPriority,

    byCategory,

    byAssetStatus,

    topAssets,

    recentTickets
  });
};