import { json, options } from "@/lib/api";
import { listHeroSlides } from "@/lib/hero";

export async function OPTIONS(request: Request) {
  return options(request);
}

export async function GET(request: Request) {
  const slides = await listHeroSlides(true);
  return json(request, { slides });
}
