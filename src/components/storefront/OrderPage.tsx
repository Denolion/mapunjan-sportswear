import { FormEvent, useState } from 'react';
import { ArrowRight, Check, Clock3, ExternalLink, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CartItem, DeliveryLocation, OrderResult, ShopSettings, formatKES } from '@/lib/types';
import { cartTotal } from '@/lib/cart';
import { productImage } from '@/components/storefront/shared';

type Nav = (to: string) => void;

export function OrderPage({ cart, setCart, updateItemQty, removeItem, clearCart, locations, settings, setOrderResult, orderResult, navigate }: {
  cart: CartItem[];
  setCart: (items: CartItem[]) => void;
  updateItemQty: (productId: string, size: string, quantity: number) => void;
  removeItem: (productId: string, size: string) => void;
  clearCart: () => void;
  locations: DeliveryLocation[];
  settings: ShopSettings | null;
  setOrderResult: (result: OrderResult | null) => void;
  orderResult: OrderResult | null;
  navigate: Nav;
}) {
  const [form, setForm] = useState({ name: '', phone: '', location: '', customLocation: '', date: '', time: '', instructions: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const total = cartTotal(cart);
  const update = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (cart.length === 0 || !form.name || !form.phone || !form.location || !form.date || !form.time) {
      setError('Please complete all required details before placing your order.');
      return;
    }
    setSubmitting(true);
    setError('');
    const location = form.location === 'Other / Custom Location' ? form.customLocation : form.location;

    let orderNumber = `MAP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-0001`;
    let orderId = crypto.randomUUID();
    let serverTotal = total;

    if (supabase) {
      const itemsPayload = cart.map((item) => ({
        product_id: item.product.id,
        size: item.size,
        quantity: item.quantity,
      }));
      const { data, error: orderError } = await supabase.rpc('place_public_order_multi', {
        p_customer_name: form.name,
        p_customer_phone: form.phone,
        p_delivery_location: location,
        p_preferred_delivery_date: form.date,
        p_preferred_delivery_time: form.time,
        p_additional_instructions: form.instructions,
        p_items: itemsPayload,
      });
      if (orderError || !data) {
        setError(orderError?.message || 'We could not place that order right now. Please try again or contact us on WhatsApp.');
        setSubmitting(false);
        return;
      }
      orderNumber = data.order_number;
      orderId = data.order_id;
      serverTotal = Number(data.total_amount);
    }

    // Build WhatsApp message with all items
    const itemLines = cart.map((item, idx) => {
      const subtotal = item.product.current_price * item.quantity;
      const classLabel = item.product.classification !== 'Regular' ? ` (${item.product.classification})` : '';
      return `${idx + 1}. ${item.product.team_name} ${item.product.product_name}${classLabel}
   Season: ${item.product.season}
   Size: ${item.size}
   Quantity: ${item.quantity}
   Unit Price: ${formatKES(item.product.current_price)}
   Subtotal: ${formatKES(subtotal)}`;
    }).join('\n');

    const whatsappText = `MAPUNJAN SPORTS WEAR
NEW CUSTOMER ORDER

Order Number: ${orderNumber}

CUSTOMER DETAILS
Name: ${form.name}
Phone: ${form.phone}

ORDER ITEMS
${itemLines}

GRAND TOTAL: ${formatKES(serverTotal)}

DELIVERY DETAILS
Location: ${location}
Date: ${form.date}
Time: ${form.time}
Instructions: ${form.instructions || 'None'}`;

    setOrderResult({ orderNumber, orderId, whatsappText, items: [...cart], total: serverTotal, customer: { ...form, location } });
    setSubmitting(false);
  };

  if (orderResult) {
    return <main className="page-main">
      <div className="container success-layout">
        <div className="success-card">
          <div className="success-icon"><Check size={26} /></div>
          <p className="eyebrow">Order received</p>
          <h1>Thank you for<br /><em>choosing Mapunjan.</em></h1>
          <p>Your order is safely with us. We'll confirm the details with you shortly on WhatsApp.</p>
          <div className="order-number"><span>Order number</span><strong>{orderResult.orderNumber}</strong></div>
          <a className="button button-gold button-wide" target="_blank" rel="noreferrer" href={`https://wa.me/${settings?.whatsapp_number?.replace(/\D/g, '') || '254798777231'}?text=${encodeURIComponent(orderResult.whatsappText)}`}>Contact us on WhatsApp <ExternalLink size={16} /></a>
          <button className="text-button centered" onClick={() => { setCart([]); clearCart(); setOrderResult(null); navigate('/shop'); }}>Continue shopping <ArrowRight size={15} /></button>
        </div>
        <OrderSummary result={orderResult} />
      </div>
    </main>;
  }

  return <main className="page-main">
    <div className="container order-header">
      <p className="eyebrow">Almost game time</p>
      <h1>Complete your order.</h1>
      <p>Tell us where to deliver your kit and we'll take care of the rest.</p>
    </div>
    <div className="container order-grid">
      {cart.length > 0 ? (
        <form className="order-form" onSubmit={submit}>
          <div className="cart-items-list">
            <div className="cart-list-header">
              <h2>Your cart ({cart.length} item{cart.length > 1 ? 's' : ''})</h2>
              <button type="button" className="text-button cart-clear-btn" onClick={clearCart}><Trash2 size={14} /> Clear cart</button>
            </div>
            {cart.map((item) => (
              <div className="cart-line-item" key={`${item.product.id}-${item.size}`}>
                <img src={productImage(item.product)} alt="" className="cart-line-img" />
                <div className="cart-line-info">
                  <p className="cart-line-team">{item.product.team_name}</p>
                  <h3>{item.product.product_name}</h3>
                  <span className="cart-line-meta">{item.product.season} · Size {item.size}{item.product.classification !== 'Regular' && ` · ${item.product.classification}`}</span>
                  <span className="cart-line-price">{formatKES(item.product.current_price)} each</span>
                </div>
                <div className="cart-line-controls">
                  <div className="quantity-control cart-qty">
                    <button type="button" onClick={() => updateItemQty(item.product.id, item.size, item.quantity - 1)}><Minus size={14} /></button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => updateItemQty(item.product.id, item.size, item.quantity + 1)}><Plus size={14} /></button>
                  </div>
                  <strong className="cart-line-subtotal">{formatKES(item.product.current_price * item.quantity)}</strong>
                  <button type="button" className="cart-line-remove" onClick={() => removeItem(item.product.id, item.size)} aria-label="Remove item"><X size={16} /></button>
                </div>
              </div>
            ))}
            <div className="cart-grand-total">
              <span>Grand total</span>
              <strong>{formatKES(total)}</strong>
            </div>
          </div>

          <div className="form-section">
            <div className="form-title"><span>01</span><div><h2>Your details</h2><p>We'll use these to confirm your order.</p></div></div>
            <div className="field-grid">
              <label>Full name<input required value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Your full name" /></label>
              <label>Phone number<input required value={form.phone} onChange={(event) => update('phone', event.target.value)} placeholder="07XX XXX XXX" /></label>
            </div>
          </div>
          <div className="form-section">
            <div className="form-title"><span>02</span><div><h2>Delivery details</h2><p>Choose a location and a convenient time.</p></div></div>
            <label>Delivery location<select required value={form.location} onChange={(event) => update('location', event.target.value)}><option value="">Select a location</option>{locations.map((location) => <option key={location.id} value={location.name}>{location.name}</option>)}<option>Other / Custom Location</option></select></label>
            {form.location === 'Other / Custom Location' && <label>Your preferred location<input required value={form.customLocation} onChange={(event) => update('customLocation', event.target.value)} placeholder="Enter the delivery location" /></label>}
            <div className="field-grid">
              <label>Preferred date<input required type="date" value={form.date} onChange={(event) => update('date', event.target.value)} /></label>
              <label>Preferred time<select required value={form.time} onChange={(event) => update('time', event.target.value)}><option value="">Select a time</option><option>9:00 AM – 12:00 PM</option><option>12:00 PM – 3:00 PM</option><option>3:00 PM – 6:00 PM</option></select></label>
            </div>
            <label>Additional instructions <span className="optional">Optional</span><textarea value={form.instructions} onChange={(event) => update('instructions', event.target.value)} placeholder="Anything we should know?" rows={3} /></label>
          </div>
          {error && <div className="form-error">{error}</div>}
          <button className="button button-dark button-wide" disabled={submitting}>{submitting ? 'Placing order...' : `Place order — ${formatKES(total)}`} <ArrowRight size={17} /></button>
        </form>
      ) : (
        <div className="empty-state order-empty"><ShoppingBag size={28} /><h3>Your cart is empty.</h3><p>Choose jerseys from the collection to get started.</p><button className="button button-dark" onClick={() => navigate('/shop')}>Browse jerseys</button></div>
      )}
      {cart.length > 0 && <OrderSummary result={{ orderNumber: '', orderId: '', whatsappText: '', items: cart, total, customer: { name: form.name, phone: form.phone, location: form.location, date: form.date, time: form.time, instructions: form.instructions } }} />}
    </div>
  </main>;
}

export function OrderSummary({ result }: { result: OrderResult }) {
  return <aside className="order-summary">
    <div className="summary-label">Your order ({result.items.length} item{result.items.length > 1 ? 's' : ''})</div>
    {result.items.map((item, idx) => (
      <div className="summary-product" key={`${item.product.id}-${item.size}-${idx}`}>
        <img src={productImage(item.product)} alt="" />
        <div>
          <p>{item.product.team_name}</p>
          <h3>{item.product.product_name}</h3>
          <span>{item.product.season} · Size {item.size}{item.product.classification !== 'Regular' && ` · ${item.product.classification}`}</span>
          <span className="summary-item-price">{formatKES(item.product.current_price)} × {item.quantity} = {formatKES(item.product.current_price * item.quantity)}</span>
        </div>
      </div>
    ))}
    <div className="summary-lines">
      <span className="summary-total">Grand total <b>{formatKES(result.total)}</b></span>
    </div>
    <div className="summary-note"><Clock3 size={16} /> You'll receive a confirmation on WhatsApp after placing your order.</div>
  </aside>;
}
