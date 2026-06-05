const { Op, fn, col, literal } = require('sequelize');
const { StockOut, StockIn, User, sequelize } = require('../models');

// GET /api/stockout?search=&page=&limit=
const getAll = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const include = [
      { model: StockIn, as: 'item', attributes: ['ItemName', 'SupplierName'] },
      { model: User,    as: 'recordedBy', attributes: ['User_Name'] },
    ];

    const where = search
      ? { '$item.ItemName$': { [Op.like]: `%${search}%` } }
      : {};

    const { count, rows } = await StockOut.findAndCountAll({
      where, include,
      order: [['CreatedAt', 'DESC']],
      limit: parseInt(limit), offset,
      subQuery: false,
    });

    res.json({ success: true, total: count, page: parseInt(page), data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/stockout/:id
const getOne = async (req, res) => {
  try {
    const record = await StockOut.findByPk(req.params.id, {
      include: [
        { model: StockIn, as: 'item', attributes: ['ItemName', 'SupplierName'] },
        { model: User,    as: 'recordedBy', attributes: ['User_Name'] },
      ],
    });
    if (!record) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST /api/stockout
const create = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { StockInID, QuantityOut, StockOutDate } = req.body;
    if (!StockInID || !QuantityOut || !StockOutDate)
      return res.status(400).json({ success: false, message: 'Missing required fields.' });

    // Check available stock
    const stockItem = await StockIn.findByPk(StockInID, { transaction: t });
    if (!stockItem) { await t.rollback(); return res.status(404).json({ success: false, message: 'Stock item not found.' }); }

    const totalOut = await StockOut.sum('QuantityOut', { where: { StockInID }, transaction: t }) || 0;
    const available = stockItem.TotalQuantityIn - totalOut;
    if (parseInt(QuantityOut) > available) {
      await t.rollback();
      return res.status(400).json({ success: false, message: `Insufficient stock. Available: ${available}` });
    }

    const TotalQuantityOut = totalOut + parseInt(QuantityOut);
    const record = await StockOut.create({
      StockInID, QuantityOut: parseInt(QuantityOut),
      TotalQuantityOut, StockOutDate, UserID: req.session.userId,
    }, { transaction: t });

    await t.commit();
    res.status(201).json({ success: true, message: 'Stock-out record created.', data: record });
  } catch (err) {
    await t.rollback();
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/stockout/:id
const update = async (req, res) => {
  try {
    const record = await StockOut.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Not found.' });

    const { QuantityOut, StockOutDate } = req.body;
    const diff = QuantityOut ? parseInt(QuantityOut) - record.QuantityOut : 0;
    await record.update({
      QuantityOut: QuantityOut ? parseInt(QuantityOut) : record.QuantityOut,
      TotalQuantityOut: record.TotalQuantityOut + diff,
      StockOutDate: StockOutDate || record.StockOutDate,
    });

    res.json({ success: true, message: 'Updated.', data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE /api/stockout/:id
const remove = async (req, res) => {
  try {
    const record = await StockOut.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Not found.' });
    await record.destroy();
    res.json({ success: true, message: 'Deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/stockout/report/daily  – stock status report
const dailyReport = async (req, res) => {
  try {
    const { date } = req.query; // optional filter by date
    const [results] = await sequelize.query(`
      SELECT
        si.ItemName,
        si.Description,
        SUM(si.QuantityIn)                               AS TotalReceived,
        COALESCE(SUM(so.QuantityOut), 0)                 AS TotalIssued,
        SUM(si.QuantityIn) - COALESCE(SUM(so.QuantityOut), 0) AS RemainingQty,
        MAX(si.SupplierName)                             AS LastSupplier,
        MAX(si.StockInDate)                              AS LastStockInDate
      FROM StockIn si
      LEFT JOIN StockOut so ON so.StockInID = si.StockInID
        ${date ? `AND DATE(so.StockOutDate) = '${date}'` : ''}
      GROUP BY si.ItemName, si.Description
      ORDER BY si.ItemName
    `);
    res.json({ success: true, reportDate: date || 'all-time', data: results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAll, getOne, create, update, remove, dailyReport };
