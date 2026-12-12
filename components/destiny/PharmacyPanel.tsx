'use client'

import { useEffect, useState } from 'react'
import {
  Banknote,
  Building2,
  CreditCard,
  Home,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Smartphone,
  Trash2,
  Truck,
} from 'lucide-react'

type Medicine = {
  id: string
  name: string
  type: string
  description: string
  price: number
  category: string
}
type OrderItem = { id: string; name: string; price: number }
type PrescriptionItem = { name: string; dose?: string; frequency?: string; duration?: string }
type Order = {
  id: string
  status: string
  total: number
  createdAt: string
  items: unknown
  recipientName: string | null
  phoneNumber: string | null
  address: string | null
  postalCode: string | null
  paymentMode: string | null
}
type Prescription = {
  id: string
  medicines: unknown
  createdAt: string
  nextSessionAt: string | null
  followUpRequired: boolean
  followUpNotes: string | null
  appointment: { patientName: string; professional: { type: string; user: { name: string } } }
}
type PharmacyData = {
  medicines: Medicine[]
  allowedPrescriptionItems: string[]
  prescriptions: Prescription[]
  orders: Order[]
  userProfile?: { name: string; phoneNumber: string | null }
}

const stages = [
  { key: 'PLACED', label: 'Placed' },
  { key: 'PACKED', label: 'Packed' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
]

const paymentLabels: Record<string, string> = {
  CASH_ON_DELIVERY: 'Cash on delivery',
  UPI: 'UPI · not processed',
  CARD: 'Card · not processed',
}
const frequencyLabels: Record<string, string> = {
  ONCE_DAILY: 'Once a day',
  TWICE_DAILY: 'Twice a day',
  THRICE_DAILY: 'Three times a day',
  AS_NEEDED: 'As needed',
}

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]

function getPrescriptionItems(value: unknown): PrescriptionItem[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object' || !('name' in item) || typeof item.name !== 'string')
      return []
    return [
      {
        name: item.name,
        dose: 'dose' in item && typeof item.dose === 'string' ? item.dose : undefined,
        frequency:
          'frequency' in item && typeof item.frequency === 'string' ? item.frequency : undefined,
        duration:
          'duration' in item && typeof item.duration === 'string' ? item.duration : undefined,
      },
    ]
  })
}

function getOrderItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object' || !('name' in item) || typeof item.name !== 'string')
      return []
    return [
      {
        id: 'id' in item && typeof item.id === 'string' ? item.id : '',
        name: item.name,
        price: 'price' in item && typeof item.price === 'number' ? item.price : 0,
      },
    ]
  })
}

export function PharmacyPanel({ initialData = null }: { initialData?: PharmacyData | null }) {
  const [data, setData] = useState<PharmacyData | null>(initialData)
  const [cart, setCart] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [prefilled, setPrefilled] = useState(Boolean(initialData?.userProfile))

  const [shipping, setShipping] = useState({
    recipientName: initialData?.userProfile?.name ?? '',
    phoneNumber: initialData?.userProfile?.phoneNumber ?? '',
    postalCode: '',
    houseLine: '',
    streetLine: '',
    landmark: '',
    city: '',
    state: 'Delhi',
    addressType: 'HOME' as 'HOME' | 'WORK',
    paymentMode: 'CASH_ON_DELIVERY' as 'CASH_ON_DELIVERY' | 'UPI' | 'CARD',
  })

  async function load() {
    const response = await fetch('/api/pharmacy/medicines')
    const body = (await response.json()) as PharmacyData & { error?: string }
    if (!response.ok) throw new Error(body.error || 'Could not load the pharmacy.')
    setData(body)
    if (!prefilled && body.userProfile) {
      setShipping((current) => ({
        ...current,
        recipientName: current.recipientName || body.userProfile?.name || '',
        phoneNumber: current.phoneNumber || body.userProfile?.phoneNumber || '',
      }))
      setPrefilled(true)
    }
  }

  useEffect(() => {
    if (!initialData) {
      void load().catch((err: Error) => setError(err.message))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function checkout(event: React.FormEvent) {
    event.preventDefault()
    if (!cart.length) return
    setBusy(true)
    setMessage('')
    setError('')

    const composedAddress = [
      shipping.houseLine.trim(),
      shipping.streetLine.trim(),
      shipping.landmark.trim() ? `Near ${shipping.landmark.trim()}` : '',
      `${shipping.city.trim()}, ${shipping.state}`,
      `[${shipping.addressType === 'HOME' ? 'Home' : 'Work'}]`,
    ]
      .filter(Boolean)
      .join(', ')

    try {
      const response = await fetch('/api/pharmacy/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicineIds: cart,
          recipientName: shipping.recipientName.trim(),
          phoneNumber: shipping.phoneNumber.trim(),
          address: composedAddress,
          postalCode: shipping.postalCode.trim(),
          paymentMode: shipping.paymentMode,
        }),
      })
      const body = await response.json()
      if (!response.ok) {
        setError(body.error || 'Could not place the order.')
        return
      }
      setCart([])
      await load()
      setMessage(
        'Order placed cleanly. No payment was collected and no physical shipment will be sent (MVP demo).'
      )
    } catch {
      setError('Could not place the order. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  async function advance(orderId: string) {
    const response = await fetch(`/api/orders/${orderId}/advance`, { method: 'PATCH' })
    const body = await response.json()
    if (!response.ok) {
      setError(body.error || 'Could not advance this order.')
      return
    }
    await load()
  }

  if (!data) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-12 text-[#6E7B73]">
        <p>{error || 'Loading pharmacy…'}</p>
      </main>
    )
  }

  const cartItems = data.medicines.filter((medicine) => cart.includes(medicine.id))
  const total = cartItems.reduce((sum, medicine) => sum + medicine.price, 0)

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 text-[#1D2621]">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6E7B73]">E-Pharmacy</p>
      <h1 className="mt-3 font-heading text-3xl font-normal text-[#1D2621]">
        A small shelf of wellbeing
      </h1>
      <p className="mt-2 text-sm text-[#4C5851]">
        Catalog items are informational only. No medical advice or medicines are provided, and
        orders are not fulfilled.
      </p>

      {data.prescriptions.length > 0 && (
        <section className="mt-7 rounded-3xl border border-[#E5DFD5] bg-white p-5 shadow-2xs sm:p-6">
          <h2 className="font-heading text-xl font-normal text-[#1D2621]">
            Your prescriptions and follow-up
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {data.prescriptions.map((prescription) => (
              <article
                key={prescription.id}
                className="rounded-2xl border border-[#E5DFD5] bg-[#FAF8F4] p-4"
              >
                <p className="text-xs text-[#6E7B73]">
                  For {prescription.appointment.patientName} ·{' '}
                  {getPrescriptionItems(prescription.medicines).length
                    ? 'prescribed by'
                    : 'follow-up plan by'}{' '}
                  {prescription.appointment.professional.user.name} (
                  {prescription.appointment.professional.type.toLowerCase()})
                </p>
                <h3 className="mt-1 font-semibold text-[#1D2621]">
                  Issued {new Date(prescription.createdAt).toLocaleDateString('en-IN')}
                </h3>
                <ul className="mt-3 space-y-2">
                  {getPrescriptionItems(prescription.medicines).map((item) => (
                    <li
                      key={item.name}
                      className="rounded-xl border border-[#E5DFD5] bg-white p-3 text-sm text-[#1D2621]"
                    >
                      <strong>{item.name}</strong>
                      {item.dose && <span> · {item.dose}</span>}
                      {item.frequency && (
                        <span> · {frequencyLabels[item.frequency] ?? item.frequency}</span>
                      )}
                      {item.duration && <span> · {item.duration}</span>}
                    </li>
                  ))}
                </ul>
                {!getPrescriptionItems(prescription.medicines).length && (
                  <p className="mt-3 rounded-xl border border-[#E5DFD5] bg-white p-3 text-sm text-[#4C5851]">
                    Follow-up guidance only; no medication was prescribed.
                  </p>
                )}
                <p className="mt-3 text-sm text-[#4C5851]">
                  {prescription.followUpRequired
                    ? 'Follow-up session recommended'
                    : 'No follow-up session recommended'}
                  {prescription.nextSessionAt
                    ? ` · Suggested date ${new Date(prescription.nextSessionAt).toLocaleDateString('en-IN')}`
                    : ''}
                </p>
                {prescription.followUpNotes && (
                  <p className="mt-2 whitespace-pre-wrap text-sm text-[#4C5851]">
                    {prescription.followUpNotes}
                  </p>
                )}
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={`/api/prescriptions/${prescription.id}/report`}
                  className="mt-3 inline-block rounded-full border border-[#E5DFD5] bg-white px-4 py-2 text-xs font-medium text-[#1D2621] transition hover:bg-[#F2EFE9]"
                >
                  Open / print care report
                </a>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <section>
          <div className="grid gap-4 sm:grid-cols-2">
            {data.medicines.map((medicine) => {
              const gated =
                medicine.type === 'PRESCRIPTION' &&
                !data.allowedPrescriptionItems.includes(medicine.name)
              const inCart = cart.includes(medicine.id)
              return (
                <article
                  key={medicine.id}
                  className="rounded-3xl border border-[#E5DFD5] bg-white p-5 shadow-2xs"
                >
                  <div className="flex justify-between gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        medicine.type === 'OTC'
                          ? 'border-[#C6D8CE] bg-[#E4EDE8] text-[#2B4C3F]'
                          : 'border-[#E5DFD5] bg-[#FAF8F4] text-[#4C5851]'
                      }`}
                    >
                      {medicine.type === 'OTC' ? 'General wellness' : 'Prescription-only'}
                    </span>
                    <span className="text-sm font-semibold text-[#1D2621]">
                      ₹{medicine.price}
                    </span>
                  </div>
                  <h2 className="mt-4 font-heading text-lg font-normal text-[#1D2621]">
                    {medicine.name}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#4C5851]">{medicine.description}</p>
                  <button
                    type="button"
                    disabled={gated}
                    onClick={() =>
                      setCart((current) =>
                        inCart
                          ? current.filter((id) => id !== medicine.id)
                          : [...current, medicine.id]
                      )
                    }
                    className={`mt-4 w-full rounded-full border px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      inCart
                        ? 'border-[#2B4C3F] bg-[#2B4C3F] text-[#FAF8F4]'
                        : 'border-[#E5DFD5] bg-[#FAF8F4] text-[#1D2621] hover:border-[#2B4C3F] hover:bg-[#E4EDE8]/60'
                    }`}
                  >
                    {gated ? 'Requires a prescription' : inCart ? 'Remove from cart' : 'Add to cart'}
                  </button>
                </article>
              )
            })}
          </div>
        </section>

        {/* Right: Amazon / Flipkart-style Checkout & Order Tracker */}
        <aside className="space-y-6">
          <form
            onSubmit={(event) => void checkout(event)}
            className="overflow-hidden rounded-3xl border border-[#E5DFD5] bg-white shadow-2xs"
          >
            {/* 1. Cart Summary Header */}
            <div className="border-b border-[#E5DFD5] bg-[#FAF8F4] p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-normal text-[#1D2621]">
                  Checkout Summary
                </h2>
                <span className="text-xs font-medium text-[#6E7B73]">
                  {cart.length} {cart.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              {cartItems.length > 0 ? (
                <div className="mt-3 space-y-2 border-t border-[#E5DFD5] pt-3">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-xs text-[#1D2621]"
                    >
                      <span className="truncate">{item.name}</span>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-semibold">₹{item.price}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() =>
                            setCart((current) => current.filter((id) => id !== item.id))
                          }
                          className="text-[#6E7B73] hover:text-[#7D3B26]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-dashed border-[#E5DFD5] pt-2 text-xs text-[#4C5851]">
                    <span>Delivery</span>
                    <span className="font-semibold text-[#2B4C3F]">FREE</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-[#1D2621]">
                    <span>Order Total</span>
                    <span>₹{total}</span>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-xs text-[#6E7B73]">
                  Add wellness or prescribed items from the shelf to proceed to delivery.
                </p>
              )}
            </div>

            {/* 2. Delivery Address Form (Amazon/Flipkart pattern) */}
            <div className="space-y-4 p-5">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2B4C3F]">
                  <MapPin className="h-3.5 w-3.5" /> 1. Delivery Address
                </p>
                <div className="mt-3 space-y-3">
                  <label className="block">
                    <span className="text-[11px] font-medium text-[#1D2621]">
                      Full Name (First and Last name)
                    </span>
                    <input
                      required
                      minLength={2}
                      maxLength={100}
                      placeholder="e.g. Aarav Sharma"
                      value={shipping.recipientName}
                      onChange={(e) =>
                        setShipping({ ...shipping, recipientName: e.target.value })
                      }
                      className="mt-1 h-10 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-xs text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="block">
                      <span className="text-[11px] font-medium text-[#1D2621]">
                        Mobile number
                      </span>
                      <input
                        required
                        type="tel"
                        placeholder="10-digit mobile"
                        value={shipping.phoneNumber}
                        onChange={(e) =>
                          setShipping({ ...shipping, phoneNumber: e.target.value })
                        }
                        className="mt-1 h-10 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-xs text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-medium text-[#1D2621]">PIN Code</span>
                      <input
                        required
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        maxLength={6}
                        placeholder="6 digits (e.g. 110001)"
                        value={shipping.postalCode}
                        onChange={(e) =>
                          setShipping({ ...shipping, postalCode: e.target.value })
                        }
                        className="mt-1 h-10 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-xs text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-[11px] font-medium text-[#1D2621]">
                      Flat, House no., Building, Apartment
                    </span>
                    <input
                      required
                      minLength={3}
                      maxLength={150}
                      placeholder="e.g. Flat 402, Rosewood Residency"
                      value={shipping.houseLine}
                      onChange={(e) => setShipping({ ...shipping, houseLine: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-xs text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[11px] font-medium text-[#1D2621]">
                      Area, Street, Sector, Village
                    </span>
                    <input
                      required
                      minLength={3}
                      maxLength={150}
                      placeholder="e.g. Sector 14, MG Road"
                      value={shipping.streetLine}
                      onChange={(e) => setShipping({ ...shipping, streetLine: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-xs text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[11px] font-medium text-[#1D2621]">
                      Landmark (optional)
                    </span>
                    <input
                      maxLength={100}
                      placeholder="e.g. Near Apollo Clinic"
                      value={shipping.landmark}
                      onChange={(e) => setShipping({ ...shipping, landmark: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-xs text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="block">
                      <span className="text-[11px] font-medium text-[#1D2621]">Town / City</span>
                      <input
                        required
                        minLength={2}
                        maxLength={80}
                        placeholder="e.g. Gurugram"
                        value={shipping.city}
                        onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-3 text-xs text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-medium text-[#1D2621]">State</span>
                      <select
                        value={shipping.state}
                        onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                        className="mt-1 h-10 w-full rounded-xl border border-[#E5DFD5] bg-[#FAF8F4] px-2.5 text-xs text-[#1D2621] focus:border-[#2B4C3F] focus:bg-white focus:outline-none"
                      >
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {/* Address Type Pills */}
                  <div>
                    <span className="block text-[11px] font-medium text-[#1D2621]">
                      Address type
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setShipping({ ...shipping, addressType: 'HOME' })}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium transition ${
                          shipping.addressType === 'HOME'
                            ? 'border-[#2B4C3F] bg-[#E4EDE8]/70 text-[#2B4C3F]'
                            : 'border-[#E5DFD5] bg-[#FAF8F4] text-[#4C5851]'
                        }`}
                      >
                        <Home className="h-3.5 w-3.5" /> Home (All day)
                      </button>
                      <button
                        type="button"
                        onClick={() => setShipping({ ...shipping, addressType: 'WORK' })}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium transition ${
                          shipping.addressType === 'WORK'
                            ? 'border-[#2B4C3F] bg-[#E4EDE8]/70 text-[#2B4C3F]'
                            : 'border-[#E5DFD5] bg-[#FAF8F4] text-[#4C5851]'
                        }`}
                      >
                        <Building2 className="h-3.5 w-3.5" /> Work (10am–6pm)
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Payment Method Radio Cards */}
              <div className="border-t border-[#E5DFD5] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2B4C3F]">
                  2. Payment Method
                </p>
                <div className="mt-2.5 space-y-2">
                  {[
                    {
                      value: 'CASH_ON_DELIVERY' as const,
                      title: 'Cash on Delivery / Pay on Delivery',
                      sub: 'Pay in cash or UPI at your doorstep',
                      icon: Banknote,
                    },
                    {
                      value: 'UPI' as const,
                      title: 'UPI (GPay, PhonePe, Paytm)',
                      sub: 'Demo preview · not charged',
                      icon: Smartphone,
                    },
                    {
                      value: 'CARD' as const,
                      title: 'Credit or Debit Card',
                      sub: 'Demo preview · not charged',
                      icon: CreditCard,
                    },
                  ].map((option) => {
                    const selected = shipping.paymentMode === option.value
                    const Icon = option.icon
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                          selected
                            ? 'border-[#2B4C3F] bg-[#E4EDE8]/55'
                            : 'border-[#E5DFD5] bg-[#FAF8F4] hover:bg-white'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMode"
                          checked={selected}
                          onChange={() => setShipping({ ...shipping, paymentMode: option.value })}
                          className="h-4 w-4 accent-[#2B4C3F]"
                        />
                        <Icon className="h-4 w-4 shrink-0 text-[#2B4C3F]" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1D2621]">{option.title}</p>
                          <p className="text-[11px] text-[#6E7B73]">{option.sub}</p>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#DFC0B4] bg-[#FBF2EE] p-3 text-xs text-[#7D3B26]"
                >
                  {error}
                </p>
              )}
              {message && (
                <p
                  role="status"
                  className="rounded-xl border border-[#C6D8CE] bg-[#E4EDE8] p-3 text-xs text-[#2B4C3F]"
                >
                  {message}
                </p>
              )}

              <button
                disabled={!cart.length || busy}
                className="w-full rounded-full bg-[#2B4C3F] px-5 py-3 text-sm font-medium text-[#FAF8F4] transition hover:bg-[#203A30] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy
                  ? 'Placing order…'
                  : cart.length
                  ? `Place order · ₹${total}`
                  : 'Add items to order'}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6E7B73]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#2B4C3F]" /> Discreet packaging · No
                charges collected
              </p>
            </div>
          </form>

          {/* 4. Order History & Stepper */}
          <div className="rounded-3xl border border-[#E5DFD5] bg-white p-5 shadow-2xs">
            <h2 className="flex items-center gap-2 font-heading text-lg font-normal text-[#1D2621]">
              <Truck className="h-4 w-4 text-[#2B4C3F]" /> Your Orders &amp; Tracking
            </h2>
            <div className="mt-4 space-y-4">
              {data.orders.map((order) => {
                const activeIdx = stages.findIndex((s) => s.key === order.status)
                return (
                  <article key={order.id} className="border-t border-[#E5DFD5] pt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E4EDE8] px-2.5 py-0.5 font-semibold text-[#2B4C3F]">
                        <PackageCheck className="h-3 w-3" />
                        {order.status.replaceAll('_', ' ')}
                      </span>
                      <span className="font-semibold text-[#1D2621]">₹{order.total}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#6E7B73]">
                      {new Date(order.createdAt).toLocaleString('en-IN')} ·{' '}
                      {paymentLabels[order.paymentMode ?? ''] ?? 'Payment mode not recorded'}
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-[#1D2621]">
                      {getOrderItems(order.items)
                        .map(({ name }) => name)
                        .join(', ')}
                    </p>
                    {order.recipientName && (
                      <p className="mt-1 text-[11px] leading-4 text-[#6E7B73]">
                        Deliver to: {order.recipientName} ({order.phoneNumber}) · {order.address},{' '}
                        {order.postalCode}
                      </p>
                    )}

                    {/* 4-step Flipkart/Amazon style tracker */}
                    <div className="mt-3 grid grid-cols-4 gap-1.5">
                      {stages.map((stage, index) => (
                        <div key={stage.key}>
                          <div
                            className={`h-1.5 rounded-full ${
                              activeIdx >= index ? 'bg-[#2B4C3F]' : 'bg-[#EAE4DA]'
                            }`}
                          />
                          <span
                            className={`mt-1 block truncate text-[9px] ${
                              activeIdx >= index ? 'font-semibold text-[#2B4C3F]' : 'text-[#6E7B73]'
                            }`}
                          >
                            {stage.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs">
                      <a
                        target="_blank"
                        rel="noreferrer"
                        href={`/api/orders/${order.id}/receipt`}
                        className="font-semibold text-[#2B4C3F] hover:underline"
                      >
                        Print receipt →
                      </a>
                      {order.status !== 'DELIVERED' && (
                        <button
                          type="button"
                          onClick={() => void advance(order.id)}
                          className="font-semibold text-[#4C5851] hover:text-[#2B4C3F] hover:underline"
                        >
                          Simulate next step →
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
              {!data.orders.length && (
                <p className="text-xs text-[#6E7B73]">Your orders will show here.</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
