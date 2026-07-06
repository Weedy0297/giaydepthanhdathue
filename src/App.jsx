import React, { useState, useMemo } from 'react';
import sandal1 from './assets/sandal-da.jpg';
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Check,
  ChevronDown,
  Trash2,
  MapPin,
  Phone,
  User,
  ArrowRight,
} from 'lucide-react';

/* ---------------------------------------------
   TOKENS
   ink:      #17181C  (nhãn đen trên hộp giày)
   paper:    #ECE7DD  (màu bìa carton)
   line:     #C9C2B4  (đường viền carton)
   blue:     #2E5EFF  (CTA chính, mực đóng dấu)
   orange:   #FF5A1F  (giảm giá / khan hàng)
   olive:    #6B7156  (tag phụ)
--------------------------------------------- */

const CATS = ['Tất cả', 'Giày da nam', 'Giày hè', 'Dép nam'];
const SIZES = [38, 39, 40, 41, 42, 43];

const PRODUCTS = [
  {
    id: 'GV-101',
    name: 'Giày nam',
    cat: 'Giày da nam',
    price: 459000,
    bg: '#2E5EFF',
    stock: [39, 40, 41, 42],
    tag: 'Bán chạy',
  },
  {
    id: 'GV-102',
    name: 'Giày nam 2',
    cat: 'Giày da nam',
    price: 689000,
    bg: '#17181C',
    stock: [40, 41, 42, 43],
    tag: null,
  },
  {
    id: 'GV-103',
    name: 'Dép da nam',
    cat: 'Dép nam',
    price: 259000,
    bg: '#6B7156',
    img: sandal1,
    stock: [38, 39, 40, 41],
    tag: 'Mới',
  },
  {
    id: 'GV-104',
    name: 'Dép da nam 2',
    cat: 'Dép nam',
    price: 1190000,
    bg: '#5A4632',
    stock: [40, 41, 42],
    tag: null,
  },
  {
    id: 'GV-105',
    name: 'Dép nam 3',
    cat: 'Dép nam',
    price: 899000,
    bg: '#3A2E28',
    stock: [39, 40, 41, 42, 43],
    tag: null,
  },
  {
    id: 'GV-106',
    name: 'Giày hè',
    cat: 'Giày hè',
    price: 749000,
    bg: '#FF5A1F',
    stock: [38, 39, 40, 41],
    tag: 'Khan hàng',
  },
  {
    id: 'GV-107',
    name: 'Giày hè 2',
    cat: 'Giày hè',
    price: 329000,
    bg: '#8A7B5C',
    stock: [39, 40, 41, 42],
    tag: null,
  },
  {
    id: 'GV-108',
    name: 'Giày hè 3',
    cat: 'Giày hè',
    price: 1050000,
    bg: '#2B2B2E',
    stock: [40, 41, 42, 43],
    tag: 'Mới',
  },
];

const fmt = (n) => n.toLocaleString('vi-VN') + 'đ';
const SHEET_URL =
  'https://script.google.com/macros/s/AKfycbwe1yYKaUUL2JJjbgIW8yX_aeCT3Y-la2V_uLr5kjMZDrB-BkAJ_0CoimeUm-Z6MlF2tg/exec';
export default function ShoeStore() {
  const [cat, setCat] = useState('Tất cả');
  const [cart, setCart] = useState([]); // {id, size, qty}
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pickerFor, setPickerFor] = useState(null); // product id currently choosing size
  const [stage, setStage] = useState('shop'); // shop | checkout | done
  const [orderCode, setOrderCode] = useState('');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    note: '',
    pay: 'cod',
    affiliate: '',
  });
  const [formErr, setFormErr] = useState({});

  const filtered = useMemo(
    () => (cat === 'Tất cả' ? PRODUCTS : PRODUCTS.filter((p) => p.cat === cat)),
    [cat]
  );

  const cartDetailed = cart.map((line) => ({
    ...line,
    product: PRODUCTS.find((p) => p.id === line.id),
  }));
  const subtotal = cartDetailed.reduce(
    (s, l) => s + l.product.price * l.qty,
    0
  );
  const cartCount = cart.reduce((s, l) => s + l.qty, 0);

  function addToCart(productId, size) {
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.id === productId && l.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { id: productId, size, qty: 1 }];
    });
    setPickerFor(null);
    setDrawerOpen(true);
  }

  function changeQty(id, size, delta) {
    setCart((prev) =>
      prev
        .map((l) =>
          l.id === id && l.size === size ? { ...l, qty: l.qty + delta } : l
        )
        .filter((l) => l.qty > 0)
    );
  }

  function removeLine(id, size) {
    setCart((prev) => prev.filter((l) => !(l.id === id && l.size === size)));
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Nhập họ tên';
    if (!/^0\d{9}$/.test(form.phone.trim()))
      e.phone = 'Số điện thoại 10 số, bắt đầu bằng 0';
    if (!form.address.trim()) e.address = 'Nhập địa chỉ nhận hàng';
    setFormErr(e);
    return Object.keys(e).length === 0;
  }

  function placeOrder() {
    if (!validate()) return;
    const code = 'GV' + Math.floor(100000 + Math.random() * 900000);
    setOrderCode(code);
    setStage('done');

    const itemsText = cartDetailed
      .map((l) => `${l.product.name} x${l.qty} (size ${l.size})`)
      .join('; ');

    fetch(SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        orderCode: code,
        name: form.name,
        phone: form.phone,
        address: form.address,
        note: form.note,
        pay: form.pay,
        items: itemsText,
        total: subtotal,
        affiliateCode: form.affiliate || '',
      }),
    }).catch(() => {});
  }

  function resetAll() {
    setCart([]);
    setForm({ name: '', phone: '', address: '', note: '', pay: 'cod' });
    setFormErr({});
    setStage('shop');
    setDrawerOpen(false);
  }

  return (
    <div
      style={{
        background: '#ECE7DD',
        minHeight: '100%',
        color: '#17181C',
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      }}
    >
      {/* HEADER */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: '#ECE7DD',
          borderBottom: '2px solid #17181C',
        }}
      >
        <div
          style={{
            maxWidth: 1120,
            margin: '0 auto',
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              fontWeight: 900,
              fontSize: 22,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
            }}
          >
            Giày Dép <span style={{ color: '#2E5EFF' }}>Thành Đạt Huế </span>
          </div>
          <nav style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {CATS.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  padding: '8px 14px',
                  borderRadius: 999,
                  border: '1.5px solid #17181C',
                  background: cat === c ? '#17181C' : 'transparent',
                  color: cat === c ? '#ECE7DD' : '#17181C',
                  cursor: 'pointer',
                }}
              >
                {c}
              </button>
            ))}
          </nav>
          <button
            onClick={() => setDrawerOpen(true)}
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 16px',
              borderRadius: 999,
              border: '2px solid #17181C',
              background: '#2E5EFF',
              color: '#fff',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <ShoppingBag size={18} />
            Giỏ hàng
            {cartCount > 0 && (
              <span
                style={{
                  background: '#FF5A1F',
                  color: '#fff',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 900,
                  padding: '1px 7px',
                }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* HERO */}
      <section
        style={{
          maxWidth: 1120,
          margin: '0 auto',
          padding: '48px 20px 32px',
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: 32,
          alignItems: 'center',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 13,
              fontWeight: 700,
              color: '#6B7156',
              letterSpacing: '0.08em',
              marginBottom: 10,
            }}
          >
            SIZE 38–43 · GIAO TOÀN QUỐC · CHECK COD
          </div>
          <h1
            style={{
              fontSize: 'clamp(34px, 5vw, 50px)',
              fontWeight: 900,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
              margin: 0,
              color: '#17181C',
            }}
          >
            Giày đẹp - Giá Chất
            <br />
            da nổ đổi mới.
          </h1>
          <p
            style={{
              fontSize: 16,
              color: '#3A3A3A',
              marginTop: 16,
              maxWidth: 460,
              lineHeight: 1.55,
            }}
          >
            Hàng nhập kho trực tiếp, không cộng phí sàn vào giá. Đặt hàng, chọn
            COD, nhận giày tận tay.
          </p>
          <a
            href="#grid"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 22,
              padding: '13px 22px',
              background: '#17181C',
              color: '#ECE7DD',
              fontWeight: 800,
              borderRadius: 6,
              textDecoration: 'none',
            }}
          >
            Xem sản phẩm <ArrowRight size={16} />
          </a>
        </div>
        <div
          style={{
            aspectRatio: '4/3',
            background:
              'repeating-linear-gradient(135deg, #17181C 0 2px, transparent 2px 18px)',
            border: '2px solid #17181C',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <div
            style={{
              background: '#ECE7DD',
              border: '2px solid #17181C',
              borderRadius: 6,
              padding: '18px 28px',
              transform: 'rotate(-3deg)',
            }}
          >
            <div
              style={{
                fontFamily: 'ui-monospace, monospace',
                fontSize: 12,
                fontWeight: 700,
                color: '#6B7156',
              }}
            >
              MÃ KHO
            </div>
            <div style={{ fontWeight: 900, fontSize: 26 }}>GV-2026</div>
          </div>
        </div>
      </section>

      {/* GRID */}
      <section
        id="grid"
        style={{ maxWidth: 1120, margin: '0 auto', padding: '8px 20px 64px' }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: 20,
          }}
        >
          {filtered.map((p) => (
            <div
              key={p.id}
              style={{
                border: '2px solid #17181C',
                borderRadius: 8,
                overflow: 'hidden',
                background: '#fff',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  background: p.bg,
                  aspectRatio: '1/1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                {p.img ? (
                  <img
                    src={p.img}
                    alt={p.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <ShoppingBag
                    size={46}
                    color="rgba(255,255,255,0.85)"
                    strokeWidth={1.5}
                  />
                )}
                {p.tag && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 10,
                      left: 10,
                      background: '#ECE7DD',
                      color: '#17181C',
                      fontSize: 11,
                      fontWeight: 800,
                      padding: '4px 8px',
                      borderRadius: 4,
                      textTransform: 'uppercase',
                    }}
                  >
                    {p.tag}
                  </span>
                )}
              </div>
              <div
                style={{
                  padding: 14,
                  borderTop: '2px dashed #C9C2B4',
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    fontFamily: 'ui-monospace, monospace',
                    fontSize: 11,
                    color: '#6B7156',
                    fontWeight: 700,
                  }}
                >
                  {p.id}
                </div>
                <div
                  style={{
                    fontWeight: 800,
                    fontSize: 15,
                    marginTop: 2,
                    lineHeight: 1.3,
                  }}
                >
                  {p.name}
                </div>
                <div style={{ fontWeight: 900, fontSize: 18, marginTop: 8 }}>
                  {fmt(p.price)}
                </div>

                {pickerFor === p.id ? (
                  <div style={{ marginTop: 10 }}>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        marginBottom: 6,
                        color: '#6B7156',
                      }}
                    >
                      Chọn size:
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {SIZES.map((s) => {
                        const avail = p.stock.includes(s);
                        return (
                          <button
                            key={s}
                            disabled={!avail}
                            onClick={() => addToCart(p.id, s)}
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 4,
                              border: '1.5px solid #17181C',
                              background: avail ? '#fff' : '#ECE7DD',
                              color: avail ? '#17181C' : '#C9C2B4',
                              fontWeight: 700,
                              fontSize: 13,
                              cursor: avail ? 'pointer' : 'not-allowed',
                              textDecoration: avail ? 'none' : 'line-through',
                            }}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      onClick={() => setPickerFor(null)}
                      style={{
                        marginTop: 8,
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#6B7156',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setPickerFor(p.id)}
                    style={{ marginTop: 'auto', paddingTop: 12 }}
                  >
                    <span
                      style={{
                        display: 'block',
                        textAlign: 'center',
                        padding: '9px 0',
                        marginTop: 10,
                        background: '#2E5EFF',
                        color: '#fff',
                        fontWeight: 800,
                        borderRadius: 6,
                        fontSize: 14,
                        cursor: 'pointer',
                      }}
                    >
                      Chọn size & thêm giỏ
                    </span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer
        style={{
          borderTop: '2px solid #17181C',
          padding: '20px',
          textAlign: 'center',
          fontSize: 13,
          color: '#6B7156',
          fontWeight: 700,
        }}
      >
        Giày Dép Thành Đạt Huế · Giao toàn quốc · Hỗ trợ đổi size trong 7 ngày{' '}
        <span style={{ whiteSpace: 'nowrap' }}>Hotline: 0982352778</span>
      </footer>

      {/* CART DRAWER */}
      {drawerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <div
            onClick={() => setDrawerOpen(false)}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(23,24,28,0.5)',
            }}
          />
          <div
            style={{
              position: 'relative',
              width: 'min(420px, 100%)',
              background: '#ECE7DD',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              borderLeft: '2px solid #17181C',
            }}
          >
            <div
              style={{
                padding: 18,
                borderBottom: '2px solid #17181C',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  fontWeight: 900,
                  fontSize: 18,
                  textTransform: 'uppercase',
                }}
              >
                {stage === 'checkout'
                  ? 'Thông tin đặt hàng'
                  : stage === 'done'
                  ? 'Đặt hàng thành công'
                  : 'Giỏ hàng'}
              </div>
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  if (stage === 'done') resetAll();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <X size={22} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 18 }}>
              {stage === 'shop' &&
                (cartDetailed.length === 0 ? (
                  <div
                    style={{
                      textAlign: 'center',
                      marginTop: 60,
                      color: '#6B7156',
                    }}
                  >
                    <ShoppingBag size={36} style={{ margin: '0 auto 12px' }} />
                    <div style={{ fontWeight: 700 }}>Giỏ hàng đang trống</div>
                  </div>
                ) : (
                  cartDetailed.map((l) => (
                    <div
                      key={l.id + l.size}
                      style={{
                        display: 'flex',
                        gap: 12,
                        padding: '12px 0',
                        borderBottom: '1.5px dashed #C9C2B4',
                      }}
                    >
                      <div
                        style={{
                          width: 56,
                          height: 56,
                          background: l.product.bg,
                          borderRadius: 6,
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <ShoppingBag size={22} color="rgba(255,255,255,0.85)" />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 800, fontSize: 14 }}>
                          {l.product.name}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: '#6B7156',
                            fontWeight: 700,
                          }}
                        >
                          Size {l.size}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginTop: 6,
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              border: '1.5px solid #17181C',
                              borderRadius: 6,
                              padding: '2px 6px',
                            }}
                          >
                            <button
                              onClick={() => changeQty(l.id, l.size, -1)}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                              }}
                            >
                              <Minus size={14} />
                            </button>
                            <span
                              style={{
                                fontWeight: 800,
                                fontSize: 13,
                                minWidth: 16,
                                textAlign: 'center',
                              }}
                            >
                              {l.qty}
                            </span>
                            <button
                              onClick={() => changeQty(l.id, l.size, 1)}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                              }}
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <div style={{ fontWeight: 800, fontSize: 14 }}>
                            {fmt(l.product.price * l.qty)}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => removeLine(l.id, l.size)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#6B7156',
                          alignSelf: 'flex-start',
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                ))}

              {stage === 'checkout' && (
                <div
                  style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                >
                  <Field
                    icon={<User size={15} />}
                    label="Họ và tên"
                    value={form.name}
                    err={formErr.name}
                    onChange={(v) => setForm({ ...form, name: v })}
                    placeholder="Nguyễn Văn A"
                  />
                  <Field
                    icon={<Phone size={15} />}
                    label="Số điện thoại"
                    value={form.phone}
                    err={formErr.phone}
                    onChange={(v) => setForm({ ...form, phone: v })}
                    placeholder="0987654321"
                  />
                  <Field
                    icon={<MapPin size={15} />}
                    label="Địa chỉ nhận hàng"
                    value={form.address}
                    err={formErr.address}
                    onChange={(v) => setForm({ ...form, address: v })}
                    placeholder="Số nhà, đường, phường/xã, tỉnh/thành"
                    textarea
                  />
                  <Field
                    label="Ghi chú (không bắt buộc)"
                    value={form.note}
                    onChange={(v) => setForm({ ...form, note: v })}
                    placeholder="Ví dụ: giao giờ hành chính"
                    textarea
                  />
                  <Field
                    label="Mã giới thiệu (nếu có)"
                    value={form.affiliate}
                    onChange={(v) => setForm({ ...form, affiliate: v })}
                    placeholder="Ví dụ: AN10"
                  />

                  <div>
                    <div
                      style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}
                    >
                      Thanh toán
                    </div>
                    {[
                      { id: 'cod', label: 'Thanh toán khi nhận hàng (COD)' },
                      { id: 'transfer', label: 'Chuyển khoản ngân hàng' },
                    ].map((opt) => (
                      <label
                        key={opt.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '10px 12px',
                          border: '1.5px solid #17181C',
                          borderRadius: 6,
                          marginBottom: 8,
                          cursor: 'pointer',
                          background:
                            form.pay === opt.id ? '#fff' : 'transparent',
                        }}
                      >
                        <input
                          type="radio"
                          checked={form.pay === opt.id}
                          onChange={() => setForm({ ...form, pay: opt.id })}
                        />
                        <span style={{ fontSize: 13, fontWeight: 700 }}>
                          {opt.label}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div
                    style={{
                      background: '#fff',
                      border: '1.5px solid #17181C',
                      borderRadius: 6,
                      padding: 12,
                    }}
                  >
                    {cartDetailed.map((l) => (
                      <div
                        key={l.id + l.size}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 12.5,
                          marginBottom: 4,
                        }}
                      >
                        <span>
                          {l.product.name} × {l.qty} (size {l.size})
                        </span>
                        <span style={{ fontWeight: 700 }}>
                          {fmt(l.product.price * l.qty)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {stage === 'done' && (
                <div style={{ textAlign: 'center', marginTop: 30 }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      background: '#2E5EFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 16px',
                    }}
                  >
                    <Check size={28} color="#fff" />
                  </div>
                  <div style={{ fontWeight: 900, fontSize: 18 }}>
                    Cảm ơn {form.name}!
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      fontSize: 13,
                      color: '#6B7156',
                      fontWeight: 700,
                    }}
                  >
                    Mã đơn hàng
                  </div>
                  <div
                    style={{
                      fontFamily: 'ui-monospace, monospace',
                      fontWeight: 900,
                      fontSize: 22,
                      marginTop: 2,
                    }}
                  >
                    {orderCode}
                  </div>
                  <p
                    style={{
                      fontSize: 13,
                      color: '#3A3A3A',
                      marginTop: 16,
                      lineHeight: 1.5,
                    }}
                  >
                    Đơn sẽ được giao đến <strong>{form.address}</strong>. Bên
                    mình sẽ gọi số <strong>{form.phone}</strong> để xác nhận
                    trước khi giao.
                  </p>
                </div>
              )}
            </div>

            {stage !== 'done' && cartDetailed.length > 0 && (
              <div style={{ borderTop: '2px solid #17181C', padding: 18 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 12,
                    fontWeight: 900,
                    fontSize: 16,
                  }}
                >
                  <span>Tạm tính</span>
                  <span>{fmt(subtotal)}</span>
                </div>
                {stage === 'shop' ? (
                  <button
                    onClick={() => setStage('checkout')}
                    style={btnPrimary}
                  >
                    Tiến hành đặt hàng <ArrowRight size={16} />
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => setStage('shop')} style={btnGhost}>
                      Quay lại
                    </button>
                    <button onClick={placeOrder} style={btnPrimary}>
                      Đặt hàng
                    </button>
                  </div>
                )}
              </div>
            )}

            {stage === 'done' && (
              <div style={{ borderTop: '2px solid #17181C', padding: 18 }}>
                <button onClick={resetAll} style={btnPrimary}>
                  Tiếp tục mua sắm
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const btnPrimary = {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  padding: '13px 0',
  background: '#2E5EFF',
  color: '#fff',
  fontWeight: 800,
  fontSize: 14,
  border: '2px solid #17181C',
  borderRadius: 6,
  cursor: 'pointer',
};

const btnGhost = {
  flex: 1,
  padding: '13px 0',
  background: 'transparent',
  color: '#17181C',
  fontWeight: 800,
  fontSize: 14,
  border: '2px solid #17181C',
  borderRadius: 6,
  cursor: 'pointer',
};

function Field({ icon, label, value, onChange, placeholder, err, textarea }) {
  return (
    <div>
      <div
        style={{
          fontSize: 12.5,
          fontWeight: 800,
          marginBottom: 5,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        {icon}
        {label}
      </div>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={2}
          style={{
            width: '100%',
            padding: '9px 10px',
            border: `1.5px solid ${err ? '#FF5A1F' : '#17181C'}`,
            borderRadius: 6,
            fontSize: 13.5,
            fontFamily: 'inherit',
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            width: '100%',
            padding: '9px 10px',
            border: `1.5px solid ${err ? '#FF5A1F' : '#17181C'}`,
            borderRadius: 6,
            fontSize: 13.5,
            fontFamily: 'inherit',
            boxSizing: 'border-box',
          }}
        />
      )}
      {err && (
        <div
          style={{
            fontSize: 11.5,
            color: '#FF5A1F',
            fontWeight: 700,
            marginTop: 3,
          }}
        >
          {err}
        </div>
      )}
    </div>
  );
}
