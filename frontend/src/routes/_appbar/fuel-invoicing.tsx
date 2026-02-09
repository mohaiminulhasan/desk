import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_appbar/fuel-invoicing')({
  component: RouteComponent,
})

import { useState } from 'react'

async function extractFieldsFromRects(file: File): Promise<{
  shippingLocation: string | null,
  orderDate: string | null,
  delivDate: string | null,
  invoiceNumber: string | null,
  billDate: string | null,
  dueDraftDate: string | null,
  billTo: string | null,
  shipTo: string | null,
  manifest: string | null,
  driverCarrier: string | null,
  terms: string | null,
  remitTo: string | null,
  totalOrdered: string | null,
  totalDelivered: string | null,
  productTotal: string | null,
  freightTotal: string | null,
  surcharges: string | null,
  taxFeeTotal: string | null,
  totalInvoiceToRemit: string | null,
}> {
  const rects = {
    shippingLocation: { x0: 25, y0: 740, x1: 25 + 86, y1: 740 + 16 },
    orderDate: { x0: 26, y0: 710, x1: 26 + 85, y1: 710 + 17 },
    delivDate: { x0: 25, y0: 678, x1: 25 + 86, y1: 678 + 19 },
    invoiceNumber: { x0: 513, y0: 740, x1: 513 + 74, y1: 740 + 17 },
    billDate: { x0: 514, y0: 710, x1: 514 + 73, y1: 710 + 17 },
    dueDraftDate: { x0: 513, y0: 670, x1: 513 + 74, y1: 670 + 28 },
    billTo: { x0: 84, y0: 596, x1: 84 + 187, y1: 596 + 54 },
    shipTo: { x0: 361, y0: 595, x1: 361 + 187, y1: 595 + 57 },
    manifest: { x0: 206, y0: 513, x1: 206 + 100, y1: 513 + 63 },
    driverCarrier: { x0: 421, y0: 512, x1: 421 + 83, y1: 512 + 64 },
    terms: { x0: 503, y0: 512, x1: 503 + 84, y1: 512 + 64 },
    remitTo: { x0: 30, y0: 41, x1: 30 + 173, y1: 41 + 71 },
    totalOrdered: { x0: 329, y0: 109, x1: 329 + 59, y1: 109 + 15 },
    totalDelivered: { x0: 330, y0: 95, x1: 330 + 59, y1: 95 + 15 },
    productTotal: { x0: 510, y0: 108, x1: 510 + 77, y1: 108 + 17 },
    freightTotal: { x0: 510, y0: 83, x1: 510 + 75, y1: 83 + 13 },
    surcharges: { x0: 510, y0: 70, x1: 510 + 75, y1: 70 + 13 },
    taxFeeTotal: { x0: 510, y0: 42, x1: 510 + 76, y1: 42 + 15 },
    totalInvoiceToRemit: { x0: 487, y0: 27, x1: 487 + 99, y1: 27 + 15 },
  }
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf')
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js'
  const buffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise
  const page = await pdf.getPage(1)
  const textContent = await page.getTextContent()
  const items = textContent.items.map((item: any) => ({
    text: item.str.trim(),
    x: item.transform[4],
    y: item.transform[5],
  }))
  function extract(rect: { x0: number, y0: number, x1: number, y1: number }) {
    const inRect = items.filter((item: { x: number; y: number }) =>
      item.x >= rect.x0 && item.x <= rect.x1 &&
      item.y >= rect.y0 && item.y <= rect.y1
    )
    return inRect.length ? inRect.map((i: { text: any }) => i.text).join(' ') : null
  }
  return {
    shippingLocation: extract(rects.shippingLocation),
    orderDate: extract(rects.orderDate),
    delivDate: extract(rects.delivDate),
    invoiceNumber: extract(rects.invoiceNumber),
    billDate: extract(rects.billDate),
    dueDraftDate: extract(rects.dueDraftDate),
    billTo: extract(rects.billTo),
    shipTo: extract(rects.shipTo),
    manifest: extract(rects.manifest),
    driverCarrier: extract(rects.driverCarrier),
    terms: extract(rects.terms),
    remitTo: extract(rects.remitTo),
    totalOrdered: extract(rects.totalOrdered),
    totalDelivered: extract(rects.totalDelivered),
    productTotal: extract(rects.productTotal),
    freightTotal: extract(rects.freightTotal),
    surcharges: extract(rects.surcharges),
    taxFeeTotal: extract(rects.taxFeeTotal),
    totalInvoiceToRemit: extract(rects.totalInvoiceToRemit),
  }
}

function RouteComponent() {
  const [fields, setFields] = useState<{
    shippingLocation: string | null,
    orderDate: string | null,
    delivDate: string | null,
    invoiceNumber: string | null,
    billDate: string | null,
    dueDraftDate: string | null,
    billTo: string | null,
    shipTo: string | null,
    manifest: string | null,
    driverCarrier: string | null,
    terms: string | null,
    remitTo: string | null,
    totalOrdered: string | null,
    totalDelivered: string | null,
    productTotal: string | null,
    freightTotal: string | null,
    surcharges: string | null,
    taxFeeTotal: string | null,
    totalInvoiceToRemit: string | null,
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true)
    setError(null)
    setFields(null)
    try {
      const values = await extractFieldsFromRects(file)
      setFields(values)
    } catch (err) {
      setError('Failed to parse PDF')
      console.error('PDF parse error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>Extract Invoice Data from PDF</h2>
      <input type="file" accept="application/pdf" onChange={handleFileUpload} />
      {loading && <p>Extracting data…</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {fields && (
        <div style={{ marginTop: 24 }}>
          <h3>Extracted Data</h3>
          <ul>
            <li><strong>Shipping Location:</strong> {fields.shippingLocation}</li>
            <li><strong>Order Date:</strong> {fields.orderDate}</li>
            <li><strong>Deliv Date:</strong> {fields.delivDate}</li>
            <li><strong>Invoice Number:</strong> {fields.invoiceNumber}</li>
            <li><strong>Bill Date:</strong> {fields.billDate}</li>
            <li><strong>Due/Draft Date:</strong> {fields.dueDraftDate}</li>
            <li><strong>Bill To:</strong> {fields.billTo}</li>
            <li><strong>Ship To:</strong> {fields.shipTo}</li>
            <li><strong>Manifest:</strong> {fields.manifest}</li>
            <li><strong>Driver/Carrier:</strong> {fields.driverCarrier}</li>
            <li><strong>Terms:</strong> {fields.terms}</li>
            <li><strong>Remit To:</strong> {fields.remitTo}</li>
            <li><strong>Total Ordered:</strong> {fields.totalOrdered}</li>
            <li><strong>Total Delivered:</strong> {fields.totalDelivered}</li>
            <li><strong>Product Total:</strong> {fields.productTotal}</li>
            <li><strong>Freight Total:</strong> {fields.freightTotal}</li>
            <li><strong>Surcharges:</strong> {fields.surcharges}</li>
            <li><strong>Tax/Fee Total:</strong> {fields.taxFeeTotal}</li>
            <li><strong>Total Invoice to Remit:</strong> {fields.totalInvoiceToRemit}</li>
          </ul>
        </div>
      )}
    </div>
  )
}
