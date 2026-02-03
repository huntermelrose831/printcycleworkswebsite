# PrintCycleWorks

Custom 3D print-on-demand service. Transform your photos into stunning multi-layered 3D artwork using HueForge printing techniques.

## Features

- 📸 **Photo Upload** - Drag-and-drop interface with preview
- 🎨 **Style Selection** - Realistic, Artistic, or Monochrome options
- 💳 **Stripe Payments** - Secure checkout with Stripe
- 📧 **Email Notifications** - Automated order confirmations
- 👨‍💼 **Admin Dashboard** - Manage orders, upload previews, update status
- 🗄️ **Supabase Backend** - Database and file storage
- 📱 **Fully Responsive** - Works on mobile, tablet, and desktop

## Tech Stack

- **Next.js 15** - React framework with App Router
- **Stripe** - Payment processing
- **Supabase** - Database (PostgreSQL) + File Storage
- **Resend** - Transactional emails
- **Vanilla CSS** - Custom styling (no framework dependencies)

## Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your API keys

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Setup Guide

**👉 See [SETUP_GUIDE.md](SETUP_GUIDE.md) for complete setup instructions.**

Quick checklist:

1. ✅ Create Supabase project and run schema
2. ✅ Set up Stripe test account
3. ✅ Create Resend account
4. ✅ Configure `.env.local`
5. ✅ Run webhook listener: `stripe listen --forward-to localhost:3000/api/stripe/webhook`

## Project Structure

```
app/
  ├── page.js              # Landing page
  ├── order/page.js        # Order flow (upload, configure, checkout)
  ├── success/page.js      # Order confirmation
  ├── admin/page.js        # Admin dashboard
  └── api/stripe/          # Payment endpoints
lib/
  ├── supabase.js          # Client
  └── supabase-admin.js    # Server-side admin client
supabase/
  ├── schema.sql           # Database tables
  └── SETUP.md             # Setup instructions
```

## Customer Flow

1. Upload photo
2. Select print style (Realistic/Artistic/Monochrome)
3. Choose size (8x10, 11x14, 16x20)
4. Enter shipping details
5. Pay with Stripe
6. Receive confirmation email
7. Get preview for approval
8. Receive finished print

## Admin Flow

1. Login to `/admin`
2. View all orders
3. Upload HueForge preview
4. Update order status
5. Customer gets notified

## Development

```bash
# Run dev server
npm run dev

# Run Stripe webhook listener (separate terminal)
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production

Update these in your hosting platform:

- `NEXT_PUBLIC_BASE_URL` → Your production domain
- `STRIPE_WEBHOOK_SECRET` → Production webhook secret
- All other keys from `.env.local`

## Customization

### Update Pricing

Edit `PRINT_SIZES` in `app/order/page.js`:

```javascript
const PRINT_SIZES = [
  { id: "8x10", label: '8" × 10"', price: 2900 }, // price in cents
  // Add more sizes...
];
```

### Update Print Styles

Edit `PRINT_STYLES` in `app/order/page.js`

### Customize Emails

Edit email template in `app/api/stripe/webhook/route.js`

### Change Colors

Edit CSS variables in `globals.css`:

```css
:root {
  --color-primary: #2563eb;
  --color-secondary: #7c3aed;
  /* ... */
}
```

## Testing

### Test Cards (Stripe)

- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Any future date, any CVC

## License

MIT

## Support

For setup help, see [SETUP_GUIDE.md](SETUP_GUIDE.md)

3. Visit `http://YOUR-IP:3000` on your phone

## What's Included

✅ Landing page with hero section
✅ Multi-step order form (Photo → Style → Details)
✅ Mobile-first responsive design
✅ Photo upload with preview
✅ Style selection (Realistic, Artistic, Monochrome)
✅ Success confirmation page

## Next Steps

- Add Supabase for database/storage
- Set up email notifications
- Build admin dashboard
- Add Stripe payments

---

Built with Next.js 15
