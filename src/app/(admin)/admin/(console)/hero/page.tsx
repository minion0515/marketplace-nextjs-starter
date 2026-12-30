import Image from "next/image";
import { PageIntro } from "@/components/page-states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requirePermission } from "@/lib/auth/session";
import { deleteHeroSlideAction, saveHeroSlideAction } from "@/lib/admin-actions";
import { listHeroSlides } from "@/lib/hero";

export const metadata = { title: "Homepage slides" };

export default async function AdminHeroPage() {
  await requirePermission("settings.manage");
  const slides = await listHeroSlides(false);

  return (
    <div className="space-y-8">
      <PageIntro
        title="Homepage slides"
        description="These images rotate across the full-screen storefront hero. Save a slide to change the picture, copy, and call to action."
      />

      <form action={saveHeroSlideAction} className="grid gap-4 rounded-2xl border bg-card p-5 md:grid-cols-2">
        <h2 className="font-heading text-lg md:col-span-2">Add a slide</h2>
        <Field id="title" label="Title" name="title" required />
        <Field id="ctaLabel" label="Button label" name="ctaLabel" />
        <Field id="subtitle" label="Subtitle" name="subtitle" />
        <Field id="ctaHref" label="Button link" name="ctaHref" placeholder="/shop/products" />
        <Field id="imageUrl" label="Image URL" name="imageUrl" required />
        <Field id="sortOrder" label="Sort order" name="sortOrder" type="number" defaultValue="0" />
        <label className="flex items-center gap-2 text-sm md:col-span-2">
          <input type="checkbox" name="isActive" defaultChecked />
          Active on the storefront
        </label>
        <div className="md:col-span-2">
          <Button type="submit">Add slide</Button>
        </div>
      </form>

      <div className="space-y-6">
        {slides.map((slide) => (
          <form
            key={slide.id}
            action={saveHeroSlideAction}
            className="grid gap-4 rounded-2xl border bg-card p-5 lg:grid-cols-[220px_1fr]"
          >
            <input type="hidden" name="id" value={slide.id} />
            <div className="relative min-h-36 overflow-hidden rounded-xl bg-muted">
              <Image
                src={slide.imageUrl}
                alt={slide.title}
                fill
                sizes="220px"
                className="object-cover"
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Field id={`${slide.id}-title`} label="Title" name="title" defaultValue={slide.title} required />
              <Field
                id={`${slide.id}-ctaLabel`}
                label="Button label"
                name="ctaLabel"
                defaultValue={slide.ctaLabel ?? ""}
              />
              <Field
                id={`${slide.id}-subtitle`}
                label="Subtitle"
                name="subtitle"
                defaultValue={slide.subtitle ?? ""}
              />
              <Field
                id={`${slide.id}-ctaHref`}
                label="Button link"
                name="ctaHref"
                defaultValue={slide.ctaHref ?? ""}
              />
              <Field
                id={`${slide.id}-imageUrl`}
                label="Image URL"
                name="imageUrl"
                defaultValue={slide.imageUrl}
                required
              />
              <Field
                id={`${slide.id}-sortOrder`}
                label="Sort order"
                name="sortOrder"
                type="number"
                defaultValue={String(slide.sortOrder)}
              />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="isActive" defaultChecked={slide.isActive} />
                Active
              </label>
              <div className="flex flex-wrap gap-2 md:col-span-2">
                <Button type="submit">Save slide</Button>
                <Button formAction={deleteHeroSlideAction} variant="destructive" type="submit">
                  Delete
                </Button>
              </div>
            </div>
          </form>
        ))}
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  name,
  defaultValue,
  placeholder,
  type = "text",
  required,
}: {
  id: string;
  label: string;
  name: string;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
      />
    </div>
  );
}
