# PrintCycleWorks - Complete Setup Guide

## Prerequisites

- Node.js 18+ installed
- A Stripe account (test mode is fine for development)
- A Supabase account
- A Resend account (for emails)

## 1. Clone and Install

```bash
cd printcycleworks
npm install
```

## 2. Set Up Supabase

### Create Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be provisioned

### Run Database Schema

1. Go to SQL Editor in Supabase dashboard
2. Copy contents of `supabase/schema.sql`
3. Paste and run in SQL Editor
4. Verify tables created: `orders` and `order_history`

### Create Storage Buckets

1. Go to Storage in Supabase dashboard
2. Create bucket: `customer-uploads` (private)
3. Create bucket: `approval-previews` (private)

### Set Up Storage Policies

Run in SQL Editor:

```sql
-- Allow authenticated uploads to customer-uploads
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'customer-uploads');

-- Service role full access
CREATE POLICY "Service role full access on customer-uploads"
ON storage.objects FOR ALL
TO service_role
USING (bucket_id = 'customer-uploads');

CREATE POLICY "Service role full access on approval-previews"
ON storage.objects FOR ALL
TO service_role
USING (bucket_id = 'approval-previews');
```

### Get Supabase Credentials

1. Go to Settings > API
2. Copy:
   - Project URL
   - `anon` public key
   - `service_role` key (keep secret!)

## 3. Set Up Stripe

### Get API Keys

1. Go to [stripe.com/dashboard](https://dashboard.stripe.com)
2. Enable Test Mode (top right)
3. Go to Developers > API keys
4. Copy:
   - Publishable key (starts with `pk_test_`)
   - Secret key (starts with `sk_test_`)

### Set Up Webhook

1. Install Stripe CLI: `brew install stripe/stripe-cli/stripe` (Mac) or download from stripe.com
2. Login: `stripe login`
3. Forward webhooks to local:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
4. Copy the webhook signing secret (starts with `whsec_`)

For production:

1. Go to Developers > Webhooks
2. Add endpoint: `https://yourdomain.com/api/stripe/webhook`
3. Select events: `checkout.session.completed`
4. Copy webhook signing secret

## 4. Set Up Resend (Email)

1. Go to [resend.com](https://resend.com)
2. Create account and verify domain (or use test domain)
3. Go to API Keys
4. Create new API key
5. Copy the key (starts with `re_`)

## 5. Configure Environment Variables

Create `.env.local` in project root:

```bash
# Stripe
STRIPE_SECRET_KEY=sk_test_your_key_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Resend
RESEND_API_KEY=re_your_api_key_here

# Application
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Admin (change this!)
ADMIN_PASSWORD=your_secure_password_here
```

## 6. Run Development Server

Terminal 1 - Run Next.js:

```bash
npm run dev
```

Terminal 2 - Run Stripe webhook listener (during development):

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Open http://localhost:3000

## 7. Test the Flow

### Customer Flow

1. Go to http://localhost:3000
2. Click "Start Your Order"
3. Upload a photo
4. Select style and size
5. Fill in details
6. Use Stripe test card: `4242 4242 4242 4242`
7. Any future expiry date, any CVC
8. Should redirect to success page

### Admin Flow

1. Go to http://localhost:3000/admin
2. Enter admin password
3. View orders
4. Upload preview images
5. Update order status

## 8. Production Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add all environment variables
4. Update `NEXT_PUBLIC_BASE_URL` to your domain
5. Deploy

### Stripe Production Webhook

1. Go to Stripe Dashboard > Webhooks
2. Add endpoint: `https://yourdomain.com/api/stripe/webhook`
3. Select event: `checkout.session.completed`
4. Update `STRIPE_WEBHOOK_SECRET` in production env vars

### Resend Production

1. Verify your sending domain in Resend
2. Update email sender in `app/api/stripe/webhook/route.js`

## Troubleshooting

### "Missing Supabase environment variables"

- Check `.env.local` exists and has correct values
- Restart dev server after adding env vars

### Stripe webhook not working

- Make sure Stripe CLI is running
- Check webhook secret matches
- Verify endpoint URL is correct

### Image upload fails

- Verify storage buckets exist in Supabase
- Check storage policies are set correctly
- Make sure file is under 5MB

### Email not sending

- Verify Resend API key is correct
- Check email sender domain is verified (production)
- Look at Resend dashboard for error logs

## File Structure

```
printcycleworks/
├── app/
│   ├── page.js                 # Landing page
│   ├── layout.js               # Root layout
│   ├── order/
│   │   └── page.js             # Order flow
│   ├── success/
│   │   └── page.js             # Order confirmation
│   ├── admin/
│   │   └── page.js             # Admin dashboard
│   └── api/
│       └── stripe/
│           ├── checkout/
│           │   └── route.js    # Create checkout session
│           └── webhook/
│               └── route.js    # Handle payments
├── lib/
│   ├── supabase.js             # Supabase client
│   └── supabase-admin.js       # Supabase admin client
├── supabase/
│   ├── schema.sql              # Database schema
│   └── SETUP.md                # Supabase setup details
├── globals.css                 # Global styles
└── .env.local.example          # Environment template
```

## Next Steps

1. **Customize Pricing**: Edit sizes/prices in `app/order/page.js`
2. **Add Gallery Images**: Upload examples to `public/` folder
3. **Customize Emails**: Edit email template in `app/api/stripe/webhook/route.js`
4. **Add More Styles**: Extend `PRINT_STYLES` array
5. **Improve Admin**: Add search, filtering, bulk actions
6. **Add Analytics**: Integrate Vercel Analytics or Google Analytics

## Support

For issues or questions:

- Check Supabase logs in dashboard
- Check Stripe logs in dashboard
- Check Vercel logs (production)
- Review Next.js console errors
