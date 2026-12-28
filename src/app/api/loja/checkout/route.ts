import {NextResponse} from "next/server";
import {z} from "zod";
import {createServerSupabase} from "@/lib/supabase/server";
import {serviceDatabase} from "@/lib/supabase/service";
import {checkoutEnabled,preference} from "@/lib/payments/shop-checkout";
const input=z.object({variantId:z.uuid(),requestId:z.uuid(),quantity:z.coerce.number().int().min(1).max(20),serviceVersion:z.uuid(),serviceAccept:z.literal("yes")}).strict();
export async function POST(request:Request){
  // Server-side pricing, authenticated buyer, same-origin request, no card data.
  if(!checkoutEnabled())return NextResponse.json({error:"Compras ainda não habilitadas."},{status:503});
  const site=new URL(process.env.NEXT_PUBLIC_SITE_URL!);
  if(request.headers.get("origin")!==site.origin)return NextResponse.json({error:"Origem inválida."},{status:403});
  const db=await createServerSupabase();
  const {data:{user}}=await db.auth.getUser();
  if(!user)return NextResponse.redirect(new URL("/entrar",site),303);
  if(Number(request.headers.get("content-length")||0)>16000||!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded"))return NextResponse.json({error:"Formato inválido."},{status:400});
  const data=await request.formData().catch(()=>null);
  const parsed=input.safeParse(data?Object.fromEntries(data):null);
  if(!parsed.success)return NextResponse.redirect(new URL("/loja?status=invalid",site),303);
  const {data:ready}=await db.rpc("legal_ready");
  if(ready!==true)return NextResponse.redirect(new URL("/ingresso",site),303);
  const accepted=await db.rpc("legal_record",{p_kind:"servico",p_document:parsed.data.serviceVersion,p_action:"accept",p_request:parsed.data.requestId});
  if(accepted.error||accepted.data!==true)return NextResponse.redirect(new URL("/loja?status=invalid",site),303);
  const service=serviceDatabase();
  const reservation=await service.rpc("shop_reserve_test_order",{p_buyer:user.id,p_request:parsed.data.requestId,p_variant:parsed.data.variantId,p_quantity:parsed.data.quantity});
  if(reservation.error||!reservation.data)return NextResponse.redirect(new URL("/loja/pedidos?status=reservation",site),303);
  const {id,created}=reservation.data as {id:string;created:boolean};
  // A repeated submission must never create a second external preference.
  if(!created)return NextResponse.redirect(new URL("/loja/pedidos",site),303);
  const [{data:order},{data:item}]=await Promise.all([service.from("shop_orders").select("id,expires_at").eq("id",id).single(),service.from("shop_order_items").select("product_name,quantity,unit_price_cents,variant_id").eq("order_id",id).single()]);
  if(!order||!item)return NextResponse.redirect(new URL("/loja/pedidos?status=review",site),303);
  try{
    const checkout=await preference({...order,...item});
    const {error}=await service.from("shop_orders").update({provider_preference_id:checkout.id,checkout_url:checkout.url,status:"pending"}).eq("id",id).eq("status","creating");
    if(error)throw error;
    return NextResponse.redirect(checkout.url,303);
  }catch{
    // A timeout may have created an external preference. Do not retry blindly.
    return NextResponse.redirect(new URL("/loja/pedidos?status=review",site),303);
  }
}
