import { supabase } from '@/lib/supabase';
import AdminPanel from '@/components/AdminPanel';

export const revalidate = 0;

export default async function AdminDashboard() {
  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  let errorMessage = null;
  if (ordersError) errorMessage = `Orders Error: ${ordersError.message}`;
  if (productsError) errorMessage = `${errorMessage ? errorMessage + ' | ' : ''}Products Error: ${productsError.message}`;

  if (errorMessage) {
    return (
      <div style={{ padding: '2rem', fontFamily: 'sans-serif', direction: 'rtl', color: 'red' }}>
        <h2>حدث خطأ أثناء تحميل البيانات</h2>
        <p>{errorMessage}</p>
        <p>يرجى التأكد من إعداد رابط ومشتاح Supabase بشكل صحيح في ملف .env.local أو في إعدادات Vercel.</p>
      </div>
    );
  }

  return <AdminPanel orders={orders || []} products={products || []} />;
}
