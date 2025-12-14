import mongoose from 'mongoose';
import AutoIncrementFactory from 'mongoose-sequence';
const AutoIncrement = AutoIncrementFactory(mongoose);

// ===== ITEM SCHEMA =====
const ItemSchema = new mongoose.Schema({
  type: { type: String, trim: true },
  notes: { type: String, trim: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  qty: { type: Number, default: 1 },
  price: { type: Number, default: 0 },
  total_price: { type: Number, default: 0 },
}, { _id: false });

ItemSchema.pre('validate', async function (next) {
  try {
    if (this.product) {
      const Product = mongoose.model('Product');
      const p = await Product.findById(this.product).select('price_after_discount');
      if (p) {
        this.price = p.price_after_discount || 0;
        this.total_price = this.qty * this.price;
      }
    }
    next();
  } catch (err) {
    next(err);
  }
});

// ===== FABRIC SCHEMA =====
const FabricSchema = new mongoose.Schema({
  type: { type: mongoose.Schema.Types.ObjectId, ref: 'SewingType' },
  notes: String,
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  qty: { type: Number, default: 1 },
  workshop_wages: { type: Number, default: 0 },
  price: { type: Number, default: 0 },
  total_price: { type: Number, default: 0 },
}, { _id: false });

FabricSchema.pre('validate', async function (next) {
  try {
    const Product = mongoose.model('Product');
    const SewingType = mongoose.model('SewingType');

    if (this.product) {
      const p = await Product.findById(this.product).select('price_after_discount');
      if (p) this.price = p.price_after_discount || 0;
    }

    if (this.type) {
      const t = await SewingType.findById(this.type).select('workshop_wage');
      if (t) this.workshop_wages = (t.workshop_wage || 0) * this.qty;
    }

    this.total_price = this.qty * this.price;
    next();
  } catch (err) {
    next(err);
  }
});

// ===== WINDOW SCHEMA =====
const WindowSchema = new mongoose.Schema({
  src: String,
  note: String,
  type: String,
  widths: { type: [Number], default: [] },
  height: Number,
}, { _id: false });

// ===== MATERIALS SCHEMA =====
const MaterialsSchema = new mongoose.Schema({
  oima: [ItemSchema],
  roll: [ItemSchema],
  rails: [ItemSchema],
  cleats: [ItemSchema],
  accessories: [ItemSchema],
  fabrics: [FabricSchema],
  windows: [WindowSchema],
}, { _id: false });

// ===== ROOM SCHEMA =====
const RoomSchema = new mongoose.Schema({
  room_name: { type: String, trim: true },
  materials: { type: MaterialsSchema, default: () => ({}) },
  room_workshop_wages: { type: Number, default: 0 },
  room_materials_price: { type: Number, default: 0 },
  room_total_price: { type: Number, default: 0 },
  remarks: String,
}, { _id: false });

// ===== SIMPLE PRODUCT SCHEMA =====
const ProductSimpleSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  qty: { type: Number },
  status: { type: String, enum: ['قيد الإنتظار', 'تم الإستلام في الورشة', 'جاهز للتسليم', 'تم التأكيد', 'تم التسليم', 'تم السحب', 'تم الإلغاء'], default: 'قيد الإنتظار' },
}, { _id: false });

// ===== PAYMENT SCHEMA =====
const PaymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  receipt_number: { type: String, required: true, trim: true },
  date: { type: Date, default: Date.now },
}, { _id: false });

// ===== DISCOUNT SCHEMA =====
const DiscountSchema = new mongoose.Schema({
  discount_type: { type: String, enum: ['%', 'num'], required: true },
  discount: { type: Number, required: true }, // 5 or 1200
  discount_amount: { type: Number, default: 0 }, // calculated automatically
  reason: { type: String, trim: true },
}, { _id: false });

// ===== ORDER SCHEMA =====
const OrderSchema = new mongoose.Schema({
  order_id: { type: String },
  order_seq_num: { type: Number },
  created_at: { type: Date, default: Date.now },
  customer_name: { type: String, trim: true, required: [true, 'حقل اسم العميل مطلوب '] },
  phone_number: {
    type: String,
    trim: true,
    required: [true, 'حقل رقم الهاتف الأول مطلوب'],
    match: [/^\d{11}$/, 'رقم الهاتف يجب أن يكون 11 رقمًا']
  },
  phone_number_2: { type: String, trim: true, required: false },
  area: { type: String, required: [true, 'حقل المنطقة مطلوب '] },
  address: { type: String, required: [true, 'حقل العنوان مطلوب '] },
  branch: {
    type: String,
    enum: ["Cairo", "Alexandria", "October", "Delta", "Fayoum"],
    required: true,
  },
  sales_man: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesMan', required: [true, 'حقل اسم البائع مطلوب '] },
  show_room: { type: mongoose.Schema.Types.ObjectId, ref: 'ShowRoom', required: [true, 'حقل اسم الصالة مطلوب '] },
  technical: { type: String, required: [true, 'حقل اسم الفني مطلوب '] },
  order_type: { type: String, required: [true, 'حقل نوع الأوردر مطلوب '] },
  delivery_type: { type: String, required: [true, 'حقل نوع التسليم مطلوب '] },
  delivery_date: { type: Date, required: [true, 'حقل تاريخ التسليم مطلوب '] },
  products: [ProductSimpleSchema],
  rooms: [RoomSchema],

  installation_fees_enabled: {
    type: Boolean,
    default: false,
  },

  installation_fees_qty: {
    type: Number,
    default: 0,
  },

  installation_fees: {
    type: Number,
    default: 0,
  },
  total_workshop_wages: { type: Number, default: 0 },
  total_price: { type: Number, default: 0 },
  total_price_before_discounts: Number,

  // 🧾 Discounts array
  discounts: [DiscountSchema],
  total_discount_amount: Number,

  final_price: { type: Number, default: 0 },
  vip: { type: Boolean, default: false },
  status: { type: String, enum: ['un_confirmed', 'open', 'closed'], default: 'un_confirmed' },
  attachments: [String],

  // 🧾 Payment fields
  payments: [PaymentSchema],
  total_payments: { type: Number, default: 0 },
  remaining_amount: { type: Number, default: 0 },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
});

// ===== AUTO INCREMENT =====
OrderSchema.plugin(AutoIncrement, { id: 'order_seq', inc_field: 'order_seq_num', start_seq: 1 });


// Helper: calculate sold quantity for rails
function calculateRailQty(qty) {
  if (qty < 2) return 2;
  return Math.ceil(qty * 4) / 4; // round up to nearest 0.25
}

// Helper: calculate total price for rails
function calculateRailPrice(qty, unitPrice) {
  const soldQty = calculateRailQty(qty);
  return soldQty * unitPrice;
}

OrderSchema.pre('save', async function (next) {
  try {
    const Customer = mongoose.model('Customer');
    let customerDoc = null;

    if (this.phone_number) {
      customerDoc = await Customer.findOne({ phone_number: this.phone_number });
      if (!customerDoc) {
        customerDoc = await Customer.create({
          name: this.customer_name,
          phone_number: this.phone_number,
          phone_number_2: this.phone_number_2 || '',
          area: this.area || '',
          address: this.address || '',
          orders: [],
        });
      }
    }

    let totalWages = 0;
    let totalMaterials = 0;
    const productMap = new Map();

    this.rooms.forEach(room => {
      let roomWages = 0;
      let roomMaterials = 0;
      const mats = room.materials;

      // Fabrics
      mats?.fabrics?.forEach(f => {
        roomWages += f.workshop_wages || 0;
        roomMaterials += f.total_price || 0;
        const key = f.product?.toString();
        if (key) {
          if (productMap.has(key)) {
            const existing = productMap.get(key);
            existing.qty += f.qty;
            existing.total_price += f.total_price;
          } else {
            productMap.set(key, { product: f.product, qty: f.qty, status: 'قيد الإنتظار', total_price: f.total_price });
          }
        }
      });

      // Other categories
      ['oima', 'roll', 'rails', 'cleats', 'accessories'].forEach(cat => {
        mats?.[cat]?.forEach(i => {
          let itemPrice = i.total_price || 0;
          let soldQty = i.qty;

          if (cat === 'rails') {
            soldQty = calculateRailQty(i.qty);
            const unitPrice = i.price || 0;
            itemPrice = calculateRailPrice(i.qty, unitPrice);
          }

          roomMaterials += itemPrice;

          const key = i.product?.toString();
          if (key) {
            if (productMap.has(key)) {
              const existing = productMap.get(key);
              existing.qty += soldQty;          // ← sum sold qty
              existing.total_price += itemPrice; // sum adjusted price
            } else {
              productMap.set(key, {
                product: i.product,
                qty: soldQty,                   // ← sold qty
                status: 'قيد الإنتظار',
                total_price: itemPrice,
              });
            }
          }
        });
      });

      room.room_workshop_wages = roomWages;
      room.room_materials_price = roomMaterials;
      room.room_total_price = roomWages + roomMaterials;

      totalWages += roomWages;
      totalMaterials += roomMaterials;
    });

    this.products = Array.from(productMap.values());
    this.total_workshop_wages = totalWages;
    this.total_price = totalMaterials;

    // Discounts
    let totalDiscount = 0;
    const subtotal = totalWages + totalMaterials;

    if (Array.isArray(this.discounts)) {
      this.discounts.forEach(d => {
        if (d.discount_type === '%') {
          d.discount_amount = (subtotal * d.discount) / 100;
        } else if (d.discount_type === 'num') {
          d.discount_amount = d.discount;
        } else {
          d.discount_amount = 0;
        }
        totalDiscount += d.discount_amount;
      });
    }

    this.final_price = subtotal - totalDiscount;

    // Payments
    const totalPayments = (this.payments || []).reduce((sum, p) => sum + (p.amount || 0), 0);
    this.total_payments = totalPayments;
    this.remaining_amount = this.final_price - totalPayments;

    if (customerDoc && this.isNew) {
      customerDoc.orders.push(this._id);
      await customerDoc.save();
    }

    next();
  } catch (err) {
    next(err);
  }
});



OrderSchema.post('save', async function (doc, next) {
  try {
    // 🔹 Auto-generate order_id if missing
    if (!doc.order_id && doc.order_seq_num != null) {
      doc.order_id = doc.order_seq_num.toString().padStart(6, '0');
      await doc.save();
    }

    next();
  } catch (err) {
    console.error("Error linking order to salesman:", err);
    next(err);
  }
});

// ===== POST-SAVE =====
OrderSchema.post('save', async function (doc, next) {
  try {
    if (!doc.order_id && doc.order_seq_num != null) {
      doc.order_id = doc.order_seq_num.toString().padStart(6, '0');
      await doc.save();
    }
    next();
  } catch (err) {
    next(err);
  }
});

const Order = mongoose.model('Order', OrderSchema);
export default Order;
