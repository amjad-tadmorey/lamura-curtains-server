import Order from '../models/Order.js';
import PurchaseOrder from '../models/PurchaseOrder.js';


// ===== CREATE ORDER =====
export const createOrder = async (req, res) => {
  console.log(req.body);

  try {
    const orderData = { ...req.body, created_by: req.body.created_by };
    const order = new Order(orderData);
    const saved = await order.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).json(err.message);
  }
};

// ===== GET ALL ORDERS =====
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ created_at: -1 })
      .populate('rooms.materials.fabrics.product')
      .populate('rooms.materials.fabrics.type')
      .populate('rooms.materials.oima.product')
      .populate('rooms.materials.roll.product')
      .populate('rooms.materials.rails.product')
      .populate('rooms.materials.cleats.product')
      .populate('rooms.materials.accessories.product')
      .populate('sales_man')
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching orders', error: err.message });
  }
};

// ===== GET SINGLE ORDER =====
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      // Populate rooms materials
      .populate('rooms.materials.fabrics.product')
      .populate('rooms.materials.fabrics.type')
      .populate('rooms.materials.oima.product')
      .populate('rooms.materials.roll.product')
      .populate('rooms.materials.rails.product')
      .populate('rooms.materials.cleats.product')
      .populate('rooms.materials.accessories.product')
      .populate('products.product')
      .populate('sales_man')
      .populate('show_room')

    if (!order) return res.status(404).json({ message: 'Order not found' });

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching order', error: err.message });
  }
};

// ===== UPDATE ORDER =====
export const updateOrder = async (req, res) => {
  try {
    const updated = await Order.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: 'Order not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating order', error: err.message });
  }
};


// Update order status
export const updateOrdersStatus = async (req, res) => {
  try {
    const { ids, status } = req.body;

    if (!Array.isArray(ids) || ids.length === 0 || !status) {
      return res.status(400).json({ message: "Invalid data" });
    }

    await Order.updateMany(
      { _id: { $in: ids } },
      { $set: { status } }
    );

    res.json({ message: "Orders updated successfully" });
  } catch (error) {
    console.error("Error updating orders:", error);
    res.status(500).json({ message: "Error updating orders", error });
  }
};


// PUT /api/orders/:orderId/products/:productId/status
export const updateProductStatus = async (req, res) => {
  try {
    const { orderId, productId } = req.params;
    const { status } = req.body;

    if (!['قيد الإنتظار', 'تم الإستلام في الورشة', 'جاهز للتسليم', 'تم التأكيد', 'تم التسليم', 'تم السحب', 'تم الإلغاء'].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    // Find the order containing that product
    const order = await Order.findOne({
      _id: orderId,
      "products.product": productId,
    });

    if (!order) {
      return res.status(404).json({ message: "Order or product not found" });
    }

    // Use positional $ operator to directly update nested product
    const updatedOrder = await Order.findOneAndUpdate(
      { _id: orderId, "products.product": productId },
      { $set: { "products.$.status": status } },
      { new: true }
    );

    res.json({
      message: "Product status updated successfully",
      productId,
      status,
      updatedOrder,
    });

  } catch (err) {
    console.error("Error updating product status:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// PATCH /api/orders/:id/products/status
export const updateMultipleProductStatuses = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { productIds, status } = req.body;

    if (!Array.isArray(productIds) || productIds.length === 0 || !status) {
      return res.status(400).json({ message: "productIds and status are required" });
    }

    if (!['قيد الإنتظار', 'تم الإستلام في الورشة', 'جاهز للتسليم', 'تم التأكيد', 'تم التسليم', 'تم السحب', 'تم الإلغاء'].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    // Perform an atomic update using $[elem] array filter
    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      {
        $set: {
          "products.$[elem].status": status,
        },
      },
      {
        arrayFilters: [{ "elem.product": { $in: productIds } }],
        new: true,
      }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({
      message: "Statuses updated successfully",
      updatedOrder,
    });
  } catch (err) {
    console.error("Error updating multiple product statuses:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// PATCH /api/orders/:id/delivery-date
export const updateOrderDeliveryDate = async (req, res) => {
  try {
    const { id } = req.params;
    const { delivery_date } = req.body;

    if (!delivery_date) {
      return res.status(400).json({ message: "delivery_date is required" });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { delivery_date },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({ message: "Delivery date updated", order });
  } catch (err) {
    console.error("Error updating delivery date:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const addPayment = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { amount, receipt_number, date } = req.body;

    if (!amount || !receipt_number) {
      return res.status(400).json({ error: 'Amount and receipt_number are required' });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Add payment
    order.payments.push({ amount, receipt_number, date: date || new Date() });

    // Recalculate totals
    order.total_payments = order.payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    order.remaining_amount = order.final_price - order.total_payments;

    await order.save({ validateBeforeSave: false });

    res.status(200).json({ message: 'Payment added', order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

export const addDiscountToOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { discount_type, discount, reason } = req.body;

    if (!discount_type || !discount) {
      return res.status(400).json({ message: "Missing discount_type or discount" });
    }

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    // Calculate discount amount based on type
    let discount_amount = 0;
    if (discount_type === "%") {
      discount_amount = (order.total_price_before_discounts * discount) / 100;
    } else if (discount_type === "num") {
      discount_amount = discount;
    }

    // Add new discount
    const newDiscount = { discount_type, discount, discount_amount, reason };
    order.discounts.push(newDiscount);

    // Update total discount + final price
    order.total_discount_amount = order.discounts.reduce((sum, d) => sum + d.discount_amount, 0);
    order.final_price = order.total_price_before_discounts - order.total_discount_amount;

    await order.save({ validateBeforeSave: false });

    res.json({
      message: "Discount added successfully",
      order,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Add attachments to an order
export const addOrderAttachments = async (req, res) => {
  try {
    const { orderId, attachments } = req.body;

    if (!orderId || !Array.isArray(attachments)) {
      return res.status(400).json({ message: "Invalid input" });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { $push: { attachments: { $each: attachments } } },
      { new: true }
    );

    if (!order) return res.status(404).json({ message: "Order not found" });

    res.json({ message: "Attachments added", order });
  } catch (err) {
    console.error("Error adding attachments:", err);
    res.status(500).json({ message: "Server error" });
  }
};


export const removeOrderAttachment = async (req, res) => {
  try {
    const { id } = req.params;
    const { fileUrl } = req.body;

    if (!fileUrl) {
      return res.status(400).json({ message: "fileUrl is required" });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { $pull: { attachments: fileUrl } },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ message: "Attachment removed successfully", order: updatedOrder });
  } catch (err) {
    res.status(500).json({ message: "Error removing attachment", error: err.message });
  }
};

// Generate POs
export const generatePOs = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id).populate({
      path: "rooms.materials.rails.product rooms.materials.fabrics.product rooms.materials.accessories.product",
    });

    if (!order) return res.status(404).json({ message: "Order not found" });


    // Group items by supplier
    const poMap = {};

    order.rooms.forEach((room) => {
      const materials = room.materials;

      ["rails", "fabrics", "accessories"].forEach((matType) => {
        if (!materials[matType]) return;

        materials[matType].forEach((item) => {
          if (!item.product) return;

          const { supplier, name, sapID, supplying_type } = item.product;
          if (!supplying_type || supplying_type.toString() === 'ready') return; // skip this supplier

          if (!poMap[supplier]) poMap[supplier] = [];

          poMap[supplier].push({
            room_name: room.room_name,
            product_name: name,
            sapID,
            qty: item.qty,
            supplier,
          });
        });
      });
    });

    // Create PO documents
    const createdPOs = [];
    for (const supplier in poMap) {
      const items = poMap[supplier];
      const total_qty = items.reduce((sum, i) => sum + i.qty, 0);

      const po = await PurchaseOrder.create({
        order: order._id,
        supplier,
        items,
        total_qty,
      });

      createdPOs.push(po);
    }

    res.json({
      message: "Purchase Orders generated successfully",
      purchaseOrders: createdPOs,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ===== DELETE ORDER =====
export const deleteOrder = async (req, res) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error deleting order', error: err.message });
  }
};
