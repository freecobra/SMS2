const { Op } = require('sequelize');
const { StockIn, User } = require('../models');

// GET /api/stockin?search=&page=&limit=
const getAll = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = search
      ? { [Op.or]: [
          { ItemName:     { [Op.like]: `%${search}%` } },
          { SupplierName: { [Op.like]: `%${search}%` } },
          { Description:  { [Op.like]: `%${search}%` } },
        ]}
      : {};

    const { count, rows } = await StockIn.findAndCountAll({
      where,
      include: [{ model: User, as: 'recordedBy', attributes: ['User_Name'] }],
      order: [['CreatedAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.json({ success: true, total: count, page: parseInt(page), limit: parseInt(limit), data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/stockin/:id
const getOne = async (req, res) => {
  try {
    const record = await StockIn.findByPk(req.params.id, {
      include: [{ model: User, as: 'recordedBy', attributes: ['User_Name'] }],
    });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found.' });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST /api/stockin
const create = async (req, res) => {
  try {
    const { ItemName, Description, QuantityIn, SupplierName, StockInDate } = req.body;
    if (!ItemName || !QuantityIn || !SupplierName || !StockInDate)
      return res.status(400).json({ success: false, message: 'Missing required fields.' });

    // Compute running TotalQuantityIn for this item
    const prev = await StockIn.sum('QuantityIn', { where: { ItemName } }) || 0;
    const TotalQuantityIn = prev + parseInt(QuantityIn);

    const record = await StockIn.create({
      ItemName, Description, QuantityIn: parseInt(QuantityIn),
      TotalQuantityIn, SupplierName, StockInDate,
      UserID: req.session.userId,
    });

    res.status(201).json({ success: true, message: 'Stock-in record created.', data: record });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/stockin/:id
const update = async (req, res) => {
  try {
    const record = await StockIn.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Record not found.' });

    const { ItemName, Description, QuantityIn, SupplierName, StockInDate } = req.body;
    const diff = parseInt(QuantityIn) - record.QuantityIn;
    await record.update({
      ItemName: ItemName || record.ItemName,
      Description: Description !== undefined ? Description : record.Description,
      QuantityIn: QuantityIn ? parseInt(QuantityIn) : record.QuantityIn,
      TotalQuantityIn: record.TotalQuantityIn + diff,
      SupplierName: SupplierName || record.SupplierName,
      StockInDate: StockInDate || record.StockInDate,
    });

    res.json({ success: true, message: 'Updated.', data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE /api/stockin/:id
const remove = async (req, res) => {
  try {
    const record = await StockIn.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Record not found.' });
    await record.destroy();
    res.json({ success: true, message: 'Deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/stockin/items/list  – unique item names for dropdowns
const getItemNames = async (req, res) => {
  try {
    const items = await StockIn.findAll({
      attributes: ['StockInID', 'ItemName', 'TotalQuantityIn'],
      group: ['ItemName'],
      order: [['ItemName', 'ASC']],
    });
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getAll, getOne, create, update, remove, getItemNames };
