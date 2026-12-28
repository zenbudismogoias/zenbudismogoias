import {NextResponse} from "next/server";
import {checkoutEnabled,validSignature,readPayment} from "@/lib/payments/shop-checkout";
import {serviceDatabase} from "@/lib/supabase/service";
export async function POST(request:Request){
  if(!checkoutEnabled())return new NextResponse(null,{status:503});
  const query=new URL(request.url).searchParams;
  const id=query.get("data.id");
  if(!id||!/^\d{1,30}$/.test(id)||!validSignature(request,id))return new NextResponse(null,{status:401});
  if(query.get("type")!=="payment")return new NextResponse(null,{status:200});
  try{
    const p=await readPayment(id);
    if(!p)return new NextResponse(null,{status:200});
    const {error}=await serviceDatabase().rpc("shop_record_test_payment",{p_order:p.orderId,p_payment:p.paymentId,p_status:p.status,p_amount:p.amount,p_net:p.net,p_updated:p.updatedAt});
    if(error)throw error;
    return new NextResponse(null,{status:200});
  }catch{return new NextResponse(null,{status:503});}
}
