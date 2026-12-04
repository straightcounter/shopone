import {
  ArrowUpRight,
  ArrowDown,
  ShoppingBag,
  MessageCircle,
  Camera,
  MapPin,
  Sparkles,
  ImageOff,
  PackageOpen,
} from "lucide-react";
import { getCatalogueProducts } from "./actions/catalogue";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "ShopOne | Explore Our Collection",
  description:
    "Discover our latest clothing collection, everyday essentials and trending styles.",
};

// STORE CONFIGURATION

const STORE = {
  name: "ShopOne",
  whatsapp: "",
  instagram: "",
  location: "",
};

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

// WHATSAPP LINK

function getWhatsAppLink(product) {
  const message = product
    ? `Hello! I'm interested in ${product.name}, priced at ${money(
        product.price
      )}. Is it available?`
    : "Hello! I would like to know more about your collection.";

  const phone = STORE.whatsapp.replace(/\D/g, "");

  if (!phone) return null;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

// PRODUCT CARD

function ProductCard({ product }) {
  const whatsappLink = getWhatsAppLink(product);

  return (
    <article className="group min-w-0">
      {/* PRODUCT IMAGE */}

      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#E2E8E5]">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageOff
              size={36}
              className="text-[#94A3B8]"
            />
          </div>
        )}

        {whatsappLink && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Enquire about ${product.name}`}
            className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#0F766E] shadow-md transition-colors hover:bg-[#0F766E] hover:text-white"
          >
            <ArrowUpRight size={21} />
          </a>
        )}
      </div>

      {/* PRODUCT DETAILS */}

      <div className="space-y-2 pt-4">
        <h3 className="line-clamp-2 text-sm font-semibold text-[#142D2A] sm:text-base">
          {product.name}
        </h3>

        <p className="text-lg font-bold text-[#0F766E]">
          {money(product.price)}
        </p>

        {whatsappLink && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-fit items-center gap-1.5 text-xs font-medium text-[#64748B] transition-colors hover:text-[#0F766E] sm:text-sm"
          >
            <MessageCircle size={15} />

            Enquire on WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}

// HOME PAGE

export default async function Home() {
  const result = await getCatalogueProducts();

  const products = result.success ? result.data : [];

  const featuredProduct = products[0];

  const whatsappLink = getWhatsAppLink();

  return (
    <main className="min-h-screen bg-[#F5F9F8] text-[#142D2A]">

      {/* ANNOUNCEMENT BAR */}

      <div className="bg-[#0F766E] px-4 py-2.5 text-center text-xs font-medium tracking-wide text-white sm:text-sm">
        Discover our latest collection — Find your next favourite.
      </div>

      {/* NAVBAR */}

      <header className="sticky top-0 z-50 border-b border-[#E2E8E5] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">

          {/* BRAND */}

          <a href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white">
              <ShoppingBag size={21} />
            </div>

            <span className="text-xl font-bold tracking-tight sm:text-2xl">
              {STORE.name}
            </span>
          </a>

          {/* NAVIGATION */}

          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="/"
              className="text-sm font-semibold text-[#0F766E]"
            >
              Home
            </a>

            <a
              href="#collection"
              className="text-sm font-medium text-[#64748B] hover:text-[#0F766E]"
            >
              Collection
            </a>

            <a
              href="#about"
              className="text-sm font-medium text-[#64748B] hover:text-[#0F766E]"
            >
              About Us
            </a>

            <a
              href="#contact"
              className="text-sm font-medium text-[#64748B] hover:text-[#0F766E]"
            >
              Contact
            </a>
          </nav>

          {/* CONTACT BUTTON */}

          {whatsappLink ? (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#115E59] sm:px-5"
            >
              <MessageCircle size={18} />

              <span className="hidden sm:inline">
                Contact Us
              </span>
            </a>
          ) : (
            <a
              href="#collection"
              className="rounded-full bg-[#0F766E] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#115E59] sm:text-sm"
            >
              Collection
            </a>
          )}
        </div>
      </header>

      {/* HERO SECTION */}

      <section className="mx-auto max-w-7xl px-5 py-6 sm:py-10 lg:px-8">
        <div className="grid overflow-hidden rounded-3xl bg-[#CCFBF1] lg:min-h-[530px] lg:grid-cols-2">

          {/* HERO CONTENT */}

          <div className="flex flex-col items-start justify-center px-7 py-12 sm:px-12 sm:py-16 lg:px-16">

            <div className="mb-6 flex items-center gap-2 rounded-full border border-[#0F766E]/20 bg-white/50 px-4 py-2 text-xs font-semibold tracking-wide text-[#0F766E]">
              <Sparkles size={15} />

              EXPLORE OUR COLLECTION
            </div>

            <h1 className="text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl xl:text-7xl">
              Your Style.

              <span className="mt-2 block text-[#0F766E]">
                Your Statement.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-[#47635F] sm:text-base">
              Discover clothing that fits your personality.
              From everyday essentials to statement pieces,
              find something for every occasion.
            </p>

            <a
              href="#collection"
              className="mt-8 flex items-center gap-3 rounded-full bg-[#0F766E] px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#115E59]"
            >
              Explore Collection

              <ArrowUpRight size={19} />
            </a>

            <div className="mt-10 flex items-center gap-3 text-xs font-medium text-[#47635F]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#0F766E]/20">
                <ArrowDown size={16} />
              </span>

              Discover your next favourite look
            </div>
          </div>

          {/* HERO IMAGE */}

          <div className="relative min-h-[320px] overflow-hidden bg-[#B5E3DA] sm:min-h-[400px] lg:min-h-full">
            {featuredProduct?.image_url ? (
              <>
                <img
                  src={featuredProduct.image_url}
                  alt={featuredProduct.name}
                  fetchPriority="high"
                  className="absolute inset-0 h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between gap-4 rounded-2xl bg-white/95 p-4 backdrop-blur-md sm:bottom-8 sm:left-8 sm:right-8">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#64748B]">
                      Featured Product
                    </p>

                    <h3 className="mt-1 truncate text-base font-bold text-[#142D2A]">
                      {featuredProduct.name}
                    </h3>

                    <p className="mt-1 font-semibold text-[#0F766E]">
                      {money(featuredProduct.price)}
                    </p>
                  </div>

                  <a
                    href="#collection"
                    aria-label="Explore collection"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-white hover:bg-[#115E59]"
                  >
                    <ArrowUpRight size={22} />
                  </a>
                </div>
              </>
            ) : (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-4 text-[#0F766E]">
                <ShoppingBag size={80} strokeWidth={1} />

                <p className="text-lg font-medium">
                  Discover Your Style
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* COLLECTION SECTION */}

      <section
        id="collection"
        className="mx-auto max-w-7xl scroll-mt-28 px-5 py-12 sm:py-16 lg:px-8"
      >

        {/* SECTION HEADER */}

        <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#0F766E]">
              FIND YOUR STYLE
            </p>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Our Latest Collection
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#64748B] sm:text-base">
              Explore our collection and find the perfect
              addition to your wardrobe.
            </p>
          </div>

          <span className="w-fit rounded-full border border-[#E2E8E5] bg-white px-4 py-2 text-sm font-medium text-[#64748B]">
            {products.length} Products
          </span>
        </div>

        {/* PRODUCT GRID */}

        {!result.success ? (
          <div className="rounded-2xl border border-[#E2E8E5] bg-white p-10 text-center">
            <p className="font-medium text-[#142D2A]">
              Unable to load our collection right now.
            </p>

            <p className="mt-2 text-sm text-[#64748B]">
              Please visit again shortly.
            </p>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#E2E8E5] bg-white px-5 py-20 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#CCFBF1]">
              <PackageOpen
                size={36}
                className="text-[#0F766E]"
              />
            </div>

            <h3 className="mt-5 text-xl font-semibold">
              Something exciting is coming!
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[#64748B]">
              We're preparing our collection. Check back
              soon to discover our latest products.
            </p>
          </div>
        )}
      </section>

      {/* ABOUT SECTION */}

      <section
        id="about"
        className="mx-auto max-w-7xl scroll-mt-28 px-5 py-10 lg:px-8"
      >
        <div className="overflow-hidden rounded-3xl bg-[#142D2A] px-7 py-14 text-center sm:px-12 sm:py-20">
          <p className="text-xs font-bold tracking-[0.2em] text-[#99F6E4]">
            ABOUT OUR STORE
          </p>

          <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-bold leading-tight text-white sm:text-5xl">
            Great style starts with being yourself.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#B5CCC8] sm:text-base">
            At {STORE.name}, we bring together styles for
            different occasions and personalities. Explore
            our collection, discover what you love and
            connect with us for more details.
          </p>

          <a
            href="#collection"
            className="mx-auto mt-8 flex w-fit items-center gap-2 rounded-full bg-[#CCFBF1] px-6 py-3.5 text-sm font-semibold text-[#0F766E] transition-colors hover:bg-white"
          >
            Discover Our Collection

            <ArrowUpRight size={18} />
          </a>
        </div>
      </section>

      {/* CONTACT SECTION */}

      <section
        id="contact"
        className="mx-auto max-w-7xl scroll-mt-28 px-5 py-12 sm:py-16 lg:px-8"
      >
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#E2E8E5] bg-white p-7 sm:p-10 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Found something you love?
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#64748B]">
              Get in touch with us to enquire about products,
              sizes, availability and more.
            </p>
          </div>

          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex shrink-0 items-center gap-3 rounded-full bg-[#0F766E] px-6 py-4 text-sm font-semibold text-white hover:bg-[#115E59]"
            >
              <MessageCircle size={21} />

              Chat on WhatsApp
            </a>
          )}
        </div>
      </section>

      {/* FOOTER */}

      <footer className="border-t border-[#E2E8E5] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">

            {/* STORE INFORMATION */}

            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white">
                  <ShoppingBag size={21} />
                </div>

                <h2 className="text-xl font-bold">
                  {STORE.name}
                </h2>
              </div>

              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#64748B]">
                Discover styles that express who you are.
                Explore our latest clothing collection.
              </p>
            </div>

            {/* QUICK LINKS */}

            <div>
              <h3 className="font-semibold">
                Quick Links
              </h3>

              <div className="mt-4 flex flex-col items-start gap-3 text-sm text-[#64748B]">
                <a href="/" className="hover:text-[#0F766E]">
                  Home
                </a>

                <a
                  href="#collection"
                  className="hover:text-[#0F766E]"
                >
                  Our Collection
                </a>

                <a
                  href="#about"
                  className="hover:text-[#0F766E]"
                >
                  About Us
                </a>

                <a
                  href="#contact"
                  className="hover:text-[#0F766E]"
                >
                  Contact Us
                </a>
              </div>
            </div>

            {/* CONNECT */}

            <div>
              <h3 className="font-semibold">
                Connect With Us
              </h3>

              <div className="mt-4 space-y-4 text-sm text-[#64748B]">
                {STORE.location && (
                  <div className="flex items-center gap-3">
                    <MapPin
                      size={19}
                      className="text-[#0F766E]"
                    />

                    {STORE.location}
                  </div>
                )}

                {whatsappLink && (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 hover:text-[#0F766E]"
                  >
                    <MessageCircle
                      size={19}
                      className="text-[#0F766E]"
                    />

                    WhatsApp
                  </a>
                )}

                {STORE.instagram && (
                  <a
                    href={STORE.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 hover:text-[#0F766E]"
                  >
  <Camera
  size={19}
  className="text-[#0F766E]"
/>

                    Instagram
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* COPYRIGHT */}

          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#E2E8E5] pt-6 text-xs text-[#64748B] sm:flex-row">
            <p>
              © {new Date().getFullYear()} {STORE.name}.
              All rights reserved.
            </p>

            <p>Powered by ShopOne</p>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON */}

      {whatsappLink && (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#0F766E] text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#115E59]"
        >
          <MessageCircle size={27} />
        </a>
      )}
    </main>
  );
}