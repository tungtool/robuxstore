import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
const schema=z.object({email:z.string().email(),items:z.array(z.object({productId:z.string().min(1),quantity:z.number().int().min(1).max(10)})).min(1).max(10)});
export async function POST(req:NextRequest){
 const parsed=schema.safeParse(await req.json().catch(()=>null));
 if(!parsed.success)return NextResponse.json({error:'Thông tin đơn hàng không hợp lệ.'},{status:400});
 try{
  const ids=parsed.data.items.map(x=>x.productId);
  const products=await prisma.product.findMany({where:{id:{in:ids},active:true,kind:{in:['DIGITAL_GOOD','GIFT_CARD']}}});
  if(products.length!==new Set(ids).size)return NextResponse.json({error:'Có sản phẩm không khả dụng.'},{status:400});
  const lines=parsed.data.items.map(i=>{const p=products.find(x=>x.id===i.productId)!;return {productId:p.id,quantity:i.quantity,unitVnd:p.priceVnd,subtotal:p.priceVnd*i.quantity};});
  const code=`RS-${Date.now().toString(36).toUpperCase()}`;
  const order=await prisma.order.create({data:{code,customerEmail:parsed.data.email,totalVnd:lines.reduce((s,x)=>s+x.subtotal,0),items:{create:lines.map(({subtotal,...line})=>line)}},select:{id:true,code:true,totalVnd:true,status:true,paymentStatus:true,createdAt:true}});
  return NextResponse.json({data:order}, {status:201});
 }catch{return NextResponse.json({error:'Không thể tạo đơn. Hãy kiểm tra database.'},{status:503});}
}
