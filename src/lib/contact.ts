export const PHONE_DISPLAY = "+91 76608 86973";
export const WHATSAPP_NUMBER = "917660886973";
export const WHATSAPP_BASE = `https://wa.me/${WHATSAPP_NUMBER}?text=`;
export const INSTAGRAM_URL = "https://www.instagram.com/aishwarya_boutique1";
export const MAPS_URL = "https://maps.app.goo.gl/YWSKbxSDLvy2idWF9";
/** Google place CID for the shop's own Maps listing. */
export const MAP_CID = "17668822750936637361";
export const MAP_QUERY =
  "AISHWARYA BOUTIQUE, Smriti Vanam Park, 5th Line, Opposite Guntur RTC Colony, Gandhi Nagar, Guntur, Andhra Pradesh 522001";
export const MAP_EMBED = `https://maps.google.com/maps?cid=${MAP_CID}&z=17&output=embed`;

export const ADDRESS =
  "Aishwarya Boutique, Smriti Vanam Park, 5th Line, Opp. Guntur RTC Colony, Gandhi Nagar, Guntur, Andhra Pradesh 522001";
export const ADDRESS_LINE =
  "Smriti Vanam Park, 5th Line, Opp. Guntur RTC Colony, Gandhi Nagar, Guntur, AP 522001";

export const DEFAULT_MESSAGE =
  "Hello Aishwarya Boutique, I found you on your website and would like to enquire about your embroidery work.";

/** Builds a prefilled WhatsApp chat link for any enquiry. */
export function whatsappLink(message: string = DEFAULT_MESSAGE, number: string = WHATSAPP_NUMBER): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Enquiry about a specific embroidery design sheet from the collection. */
export function designWhatsAppLink(
  designNumber: string,
  category: string,
  number: string = WHATSAPP_NUMBER,
): string {
  return whatsappLink(
    `Hello Aishwarya Boutique, I'm interested in Design ${designNumber} (${category}) from your website. Please share details.`,
    number,
  );
}

/** Enquiry about one of the "See It Stitched" blouse preview samples. */
export function blouseWhatsAppLink(caption: string, number: string = WHATSAPP_NUMBER): string {
  return whatsappLink(
    `Hello Aishwarya Boutique, I liked the "${caption}" blouse sample on your website. Please share details.`,
    number,
  );
}
