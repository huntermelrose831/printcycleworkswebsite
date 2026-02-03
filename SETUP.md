# Supabase Setup Instructions

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Copy your project URL and keys from Settings > API

## 2. Set Up Database

1. Go to SQL Editor in your Supabase dashboard
2. Run the schema from `supabase/schema.sql`
3. Verify tables were created: `orders` and `order_history`

## 3. Set Up Storage Buckets

### Customer Uploads Bucket

```sql
-- Create bucket for customer photo uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('customer-uploads', 'customer-uploads', false);

-- Allow authenticated uploads
CREATE POLICY "Allow authenticated uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'customer-uploads');

-- Allow service role full access
CREATE POLICY "Service role full access on customer-uploads"
ON storage.objects FOR ALL
TO service_role
USING (bucket_id = 'customer-uploads');
```

### Approval Previews Bucket

```sql
-- Create bucket for approval preview images
INSERT INTO storage.buckets (id, name, public)
VALUES ('approval-previews', 'approval-previews', false);

-- Allow service role full access
CREATE POLICY "Service role full access on approval-previews"
ON storage.objects FOR ALL
TO service_role
USING (bucket_id = 'approval-previews');

-- Allow customers to view their own previews via signed URLs
```

## 4. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

## 5. Test Connection

Run this in your Next.js app to test:

```javascript
import { supabase } from "./lib/supabase";

const { data, error } = await supabase.from("orders").select("count");
console.log("Connection test:", { data, error });
```

## 6. Storage Bucket Settings

For each bucket, set:

- Max file size: 5MB
- Allowed MIME types: image/jpeg, image/png, image/heic, image/webp
- File size limit: Enforced at upload

## Notes

- Use `supabaseAdmin` (service role) for server-side operations
- Use `supabase` (anon key) for client-side operations
- All storage operations should use signed URLs for security
- Customer uploads are automatically associated with orders
