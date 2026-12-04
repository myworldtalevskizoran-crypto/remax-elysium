export type EnquiryProperty={title:string;price:number;transaction:'for-sale'|'to-rent';reference:string;url:string};
export function rentalPeriod(reference?:string){return ['240041071-86','240471014-1577'].includes(reference??'')?'day':'month';}
export function formatPrice(price:number,transaction?:string,reference?:string) {
  return new Intl.NumberFormat('en-MT',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(price)+(transaction==='to-rent'?' / '+rentalPeriod(reference):'');
}
export function whatsappUrl(number:string,message?:string) {
  const digits=number.replace(/[^0-9]/g,'');
  if(!/^[1-9][0-9]{7,14}$/.test(digits))throw new Error('A valid international WhatsApp number is required.');
  return `https://wa.me/${digits}` + (message ? `?text=${encodeURIComponent(message)}` : '');
}
export function propertyMessage(property:EnquiryProperty) {
  return `Hello, I'm interested in this property advertised by RE/MAX Elysium.\n\nProperty: ${property.title}\nPrice: ${formatPrice(property.price,property.transaction,property.reference)}\nReference: ${property.reference}\nLink: ${property.url}\n\nIs this property still available?`;
}
export const generalMessage="Hello, I'm looking for a property in Malta. Could RE/MAX Elysium help me?";
