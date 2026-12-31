import "server-only";

import { hashPassword, verifyPassword } from "@/lib/auth/password";

export type SqlClient = {
  query<T = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
};

const categories = [
  ["Audio", "audio", "Headphones, speakers, and listening gear.", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80"],
  ["Wearables", "wearables", "Watches, fitness bands, and everyday tech.", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80"],
  ["Footwear", "footwear", "Running, training, and lifestyle shoes.", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80"],
  ["Home", "home", "Furniture, lighting, and living essentials.", "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80"],
  ["Kitchen", "kitchen", "Cookware, coffee, and tabletop tools.", "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80"],
  ["Outdoor", "outdoor", "Travel, camping, and weekend gear.", "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80"],
  ["Beauty", "beauty", "Skincare, fragrance, and daily care.", "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=80"],
  ["Office", "office", "Desks, stationery, and work accessories.", "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80"],
] as const;

const products = [
  ["audio", "Sony WH-1000XM5 Wireless Headphones", "sony-wh-1000xm5", "Flagship noise-cancelling headphones with 30-hour battery life and multipoint Bluetooth.", 348, 399, 18, true, "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80"],
  ["audio", "Apple AirPods Pro (2nd generation)", "airpods-pro-2", "Active noise cancellation, Adaptive Audio, and a MagSafe charging case.", 249, null, 24, true, "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=1200&q=80"],
  ["audio", "JBL Flip 6 Portable Speaker", "jbl-flip-6", "Waterproof Bluetooth speaker with punchy bass for travel and weekends.", 129, 149, 30, false, "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1200&q=80"],
  ["audio", "Audio-Technica AT-LP60X Turntable", "at-lp60x", "Fully automatic belt-drive turntable for everyday vinyl listening.", 149, null, 12, false, "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1200&q=80"],
  ["audio", "Bose QuietComfort Ultra Earbuds", "bose-qc-ultra-earbuds", "Immersive spatial audio earbuds with CustomTune sound calibration.", 299, null, 16, true, "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1200&q=80"],
  ["audio", "Marshall Emberton II Speaker", "marshall-emberton-ii", "Compact speaker with 30+ hours of playtime and a rugged IP67 body.", 169, 179, 14, false, "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1200&q=80"],
  ["wearables", "Apple Watch Series 9 GPS 45mm", "apple-watch-series-9", "Always-on Retina display, health sensors, and all-day battery.", 429, null, 11, true, "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80"],
  ["wearables", "Garmin Forerunner 265", "garmin-forerunner-265", "AMOLED running watch with training readiness and multi-band GPS.", 449, null, 9, false, "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=1200&q=80"],
  ["wearables", "Fitbit Charge 6", "fitbit-charge-6", "Slim fitness tracker with built-in GPS, heart-rate, and Google apps.", 159, null, 22, false, "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=1200&q=80"],
  ["wearables", "Samsung Galaxy Watch6 Classic", "galaxy-watch6-classic", "Rotating bezel smartwatch with sleep coaching and Wear OS apps.", 399, 429, 8, false, "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1200&q=80"],
  ["wearables", "Oura Ring Horizon", "oura-ring-horizon", "Discreet sleep and recovery tracking in a titanium smart ring.", 349, null, 7, true, "https://images.unsplash.com/photo-1617043786394-f977fa12eddf?auto=format&fit=crop&w=1200&q=80"],
  ["wearables", "Whoop 4.0 Band", "whoop-4", "Screenless wearable focused on strain, recovery, and sleep.", 239, null, 13, false, "https://images.unsplash.com/photo-1510017803434-a899398421b3?auto=format&fit=crop&w=1200&q=80"],
  ["footwear", "Nike Pegasus 41", "nike-pegasus-41", "Daily trainer with ReactX foam and a breathable engineered mesh upper.", 140, null, 28, true, "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80"],
  ["footwear", "Adidas Ultraboost Light", "adidas-ultraboost-light", "Responsive Boost cushioning for long runs and city walking.", 190, 210, 19, false, "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1200&q=80"],
  ["footwear", "New Balance 990v6", "new-balance-990v6", "Made in USA lifestyle runner with premium pigskin and mesh.", 200, null, 10, false, "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=1200&q=80"],
  ["footwear", "Allbirds Tree Runners", "allbirds-tree-runners", "Lightweight everyday sneakers made with eucalyptus fiber.", 100, null, 26, false, "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1200&q=80"],
  ["footwear", "Hoka Clifton 9", "hoka-clifton-9", "Max-cushion trainer with a smooth rocker for high-mileage days.", 145, null, 17, true, "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=1200&q=80"],
  ["footwear", "Converse Chuck 70 High Top", "converse-chuck-70", "Classic canvas high-top with a cushioned OrthoLite insole.", 90, null, 32, false, "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=1200&q=80"],
  ["home", "Article Sven Sofa", "article-sven-sofa", "Charme tan leather sofa with tufted bench seat and oak legs.", 1799, 1999, 4, true, "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80"],
  ["home", "Floyd Platform Bed", "floyd-platform-bed", "Modular platform bed that ships flat and assembles without tools.", 995, null, 5, false, "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80"],
  ["home", "Hay About A Chair AAC22", "hay-aac22", "Modern molded chair with oak legs for dining rooms and studios.", 329, null, 15, false, "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=1200&q=80"],
  ["home", "Casper Original Pillow", "casper-original-pillow", "Supportive pillow with a breathable cover for side and back sleepers.", 65, 75, 40, false, "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=1200&q=80"],
  ["home", "Menu JWDA Table Lamp", "menu-jwda-lamp", "Portable cordless lamp with a brushed metal stem and warm glow.", 215, null, 12, true, "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80"],
  ["home", "Brooklinen Luxe Core Sheet Set", "brooklinen-luxe-sheets", "Long-staple cotton sateen sheets with a smooth hotel finish.", 189, null, 21, false, "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80"],
  ["kitchen", "Fellow Stagg EKG Electric Kettle", "fellow-stagg-ekg", "Pour-over kettle with precise temperature control and a counterbalanced handle.", 165, null, 18, true, "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=80"],
  ["kitchen", "Breville Barista Express", "breville-barista-express", "All-in-one espresso machine with integrated conical burr grinder.", 699, 749, 6, true, "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80"],
  ["kitchen", "Le Creuset Signature Dutch Oven 5.5 qt", "le-creuset-dutch-oven", "Enameled cast iron Dutch oven for braises, bread, and slow cooking.", 420, null, 9, false, "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80"],
  ["kitchen", "Made In Stainless Clad Frying Pan", "made-in-frying-pan", "5-ply stainless skillet that sears evenly on any cooktop.", 129, null, 20, false, "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80"],
  ["kitchen", "Chemex Classic 8-Cup", "chemex-8-cup", "Hourglass pour-over coffee maker with bonded filters.", 48, null, 27, false, "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80"],
  ["kitchen", "Vitamix 5200 Blender", "vitamix-5200", "Professional blender for smoothies, soups, and nut butters.", 449, null, 8, false, "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=1200&q=80"],
  ["outdoor", "Yeti Rambler 26 oz Bottle", "yeti-rambler-26", "Insulated stainless bottle that keeps drinks cold through long days.", 40, null, 45, false, "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=80"],
  ["outdoor", "Osprey Farpoint 40 Travel Pack", "osprey-farpoint-40", "Carry-on travel backpack with a stowaway harness and laptop sleeve.", 185, null, 14, true, "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80"],
  ["outdoor", "Hydro Flask 32 oz Wide Mouth", "hydro-flask-32", "TempShield insulation for hiking, commuting, and gym bags.", 45, null, 36, false, "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=1200&q=80"],
  ["outdoor", "Rumpl Original Puffy Blanket", "rumpl-puffy-blanket", "Packable recycled-fill blanket for camping and backyard nights.", 99, 129, 18, false, "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80"],
  ["outdoor", "Black Diamond Spot 400 Headlamp", "black-diamond-spot-400", "Waterproof headlamp with red night vision and 400 lumens.", 50, null, 25, false, "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=1200&q=80"],
  ["outdoor", "Away Carry-On Suitcase", "away-carry-on", "Hardshell carry-on with a compression system and 360 wheels.", 275, null, 11, true, "https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=1200&q=80"],
  ["beauty", "The Ordinary Niacinamide 10% + Zinc", "ordinary-niacinamide", "Daily serum that helps balance oil and improve the look of skin texture.", 12, null, 60, false, "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=80"],
  ["beauty", "CeraVe Moisturizing Cream", "cerave-moisturizing-cream", "Ceramide-rich cream for face and body with 24-hour hydration.", 19, null, 48, false, "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=80"],
  ["beauty", "Glossier Boy Brow", "glossier-boy-brow", "Grooming pomade that thickens and shapes brows with flexible hold.", 18, null, 34, false, "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=80"],
  ["beauty", "Le Labo Santal 33 Eau de Parfum", "le-labo-santal-33", "Woody unisex fragrance with sandalwood, cedar, and cardamom.", 230, null, 10, true, "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=80"],
  ["beauty", "Dyson Airwrap Multi-Styler", "dyson-airwrap", "Air-styling tool that curls, waves, and smooths without extreme heat.", 599, null, 5, true, "https://images.unsplash.com/photo-1522338140262-f46f5913618a?auto=format&fit=crop&w=1200&q=80"],
  ["beauty", "Supergoop Unseen Sunscreen SPF 40", "supergoop-unseen", "Invisible, weightless SPF that works under makeup.", 38, null, 29, false, "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=1200&q=80"],
  ["office", "Logitech MX Master 3S Mouse", "logitech-mx-master-3s", "Quiet clicks, MagSpeed scrolling, and multi-device Bluetooth.", 99, null, 23, true, "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1200&q=80"],
  ["office", "Keychron Q1 Mechanical Keyboard", "keychron-q1", "Gasket-mounted aluminum keyboard with hot-swappable switches.", 169, 189, 12, false, "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=1200&q=80"],
  ["office", "Herman Miller Aeron Chair", "herman-miller-aeron", "Ergonomic office chair with PostureFit SL support.", 1495, null, 3, true, "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=1200&q=80"],
  ["office", "Moleskine Classic Notebook Large", "moleskine-classic-large", "Hard-cover ruled notebook with an elastic closure and ribbon.", 23, null, 50, false, "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=1200&q=80"],
  ["office", "BenQ ScreenBar Halo Monitor Light", "benq-screenbar-halo", "Monitor light bar that reduces glare during late work sessions.", 179, null, 9, false, "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80"],
  ["office", "Twelve South Curve Laptop Stand", "twelve-south-curve", "Aluminum riser that lifts a laptop to a more comfortable viewing height.", 60, null, 16, false, "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80"],
] as const;

async function ensureUser(
  db: SqlClient,
  email: string,
  password: string,
  fullName: string,
  role: string,
) {
  const existing = await db.query<{ id: string }>(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );
  let userId = existing.rows[0]?.id;
  if (!userId) {
    const hash = await hashPassword(password);
    const inserted = await db.query<{ id: string }>(
      `INSERT INTO users (email, password_hash, full_name)
       VALUES ($1, $2, $3) RETURNING id`,
      [email, hash, fullName],
    );
    userId = inserted.rows[0].id;
  } else {
    const current = await db.query<{ password_hash: string }>(
      "SELECT password_hash FROM users WHERE id = $1",
      [userId],
    );
    const matches = current.rows[0]
      ? await verifyPassword(password, current.rows[0].password_hash)
      : false;
    if (!matches) {
      await db.query(
        `UPDATE users
         SET password_hash = $2, full_name = $3, account_status = 'active'
         WHERE id = $1`,
        [userId, await hashPassword(password), fullName],
      );
    }
  }

  await db.query(
    `INSERT INTO user_roles (user_id, role_id)
     SELECT $1, id FROM roles WHERE name = $2
     ON CONFLICT DO NOTHING`,
    [userId, role],
  );
  await db.query(
    "INSERT INTO carts (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING",
    [userId],
  );
  return userId;
}

export async function seedDatabase(db: SqlClient) {
  const adminId = await ensureUser(
    db,
    "admin@marketlane.local",
    "Admin123!",
    "Marketlane Admin",
    "super_admin",
  );
  await db.query(
    `INSERT INTO user_roles (user_id, role_id)
     SELECT $1, id FROM roles WHERE name = 'admin'
     ON CONFLICT DO NOTHING`,
    [adminId],
  );

  const sellerUserId = await ensureUser(
    db,
    "seller@marketlane.local",
    "Seller123!",
    "North & Pine",
    "seller",
  );
  const customerId = await ensureUser(
    db,
    "customer@marketlane.local",
    "Customer123!",
    "Alex Rivera",
    "customer",
  );

  const seller = await db.query<{ id: string }>(
    `INSERT INTO sellers (user_id, status)
     VALUES ($1, 'approved')
     ON CONFLICT (user_id) DO UPDATE SET status = 'approved'
     RETURNING id`,
    [sellerUserId],
  );
  const sellerId = seller.rows[0].id;

  await db.query(
    `INSERT INTO seller_profiles (seller_id, store_name, slug, description)
     VALUES ($1, 'North & Pine', 'north-and-pine', 'Independent goods for home, travel, and daily rituals.')
     ON CONFLICT (seller_id) DO NOTHING`,
    [sellerId],
  );

  const categoryIds: Record<string, string> = {};
  for (const [index, category] of categories.entries()) {
    const result = await db.query<{ id: string; slug: string }>(
      `INSERT INTO categories (name, slug, description, image_url, sort_order)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (slug) DO UPDATE SET description = EXCLUDED.description
       RETURNING id, slug`,
      [category[0], category[1], category[2], category[3], index],
    );
    categoryIds[result.rows[0].slug] = result.rows[0].id;
  }

  for (const [index, product] of products.entries()) {
    const sku = `ML-${String(index + 1).padStart(4, "0")}`;
    const inserted = await db.query<{ id: string }>(
      `INSERT INTO products (
         seller_id, category_id, name, slug, description, sku, status,
         base_price, compare_at_price, image_url, featured
       ) VALUES ($1,$2,$3,$4,$5,$6,'active',$7,$8,$9,$10)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [
        sellerId,
        categoryIds[product[0]],
        product[1],
        product[2],
        product[3],
        sku,
        product[4],
        product[5],
        product[8],
        product[7],
      ],
    );
    await db.query(
      `INSERT INTO inventory (product_id, quantity_on_hand)
       VALUES ($1, $2)
       ON CONFLICT (product_id) DO UPDATE SET quantity_on_hand = EXCLUDED.quantity_on_hand`,
      [inserted.rows[0].id, product[6]],
    );
  }

  await db.query(
    `INSERT INTO shipping_addresses (
       user_id, full_name, line1, city, region, postal_code, country, phone, is_default
     )
     SELECT $1::uuid, 'Alex Rivera', '418 Market Street', 'San Francisco', 'CA', '94111', 'US', '4155550148', true
     WHERE NOT EXISTS (SELECT 1 FROM shipping_addresses WHERE user_id = $1::uuid)`,
    [customerId],
  );
}

const extraProducts = [
  ["audio", "Sonos Era 100 Speaker", "sonos-era-100", "Compact smart speaker with stereo sound and Wi-Fi plus Bluetooth.", 249, null, 15, true, "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1200&q=80"],
  ["wearables", "Polar Vantage V3", "polar-vantage-v3", "AMOLED multisport watch with offline maps and recovery insights.", 599, null, 6, false, "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=1200&q=80"],
  ["footwear", "On Cloudmonster", "on-cloudmonster", "Max-cushion road shoe with CloudTec cushioning for daily miles.", 170, null, 14, false, "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=1200&q=80"],
  ["home", "Burrow Range Sofa", "burrow-range-sofa", "Modular performance-fabric sofa that rearranges for apartments and lofts.", 1695, 1895, 3, false, "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80"],
  ["kitchen", "OXO Brew 9-Cup Coffee Maker", "oxo-brew-9-cup", "SCA-certified drip coffee maker with a thermal carafe.", 230, null, 11, false, "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80"],
  ["outdoor", "Patagonia Black Hole Duffel 55L", "patagonia-black-hole-55", "Weather-resistant duffel for travel, gym, and weekend trips.", 169, null, 18, false, "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80"],
  ["beauty", "Paula's Choice 2% BHA Liquid", "paulas-choice-bha", "Leave-on exfoliant that unclogs pores and smooths skin texture.", 35, null, 27, false, "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=80"],
  ["office", "Apple Magic Keyboard", "apple-magic-keyboard", "Wireless keyboard with a numeric keypad and a rechargeable battery.", 129, null, 20, false, "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=1200&q=80"],
] as const;

async function ensureSeller(
  db: SqlClient,
  email: string,
  password: string,
  fullName: string,
  storeName: string,
  slug: string,
  description: string,
) {
  const userId = await ensureUser(db, email, password, fullName, "seller");
  const seller = await db.query<{ id: string }>(
    `INSERT INTO sellers (user_id, status)
     VALUES ($1, 'approved')
     ON CONFLICT (user_id) DO UPDATE SET status = 'approved'
     RETURNING id`,
    [userId],
  );
  const sellerId = seller.rows[0].id;
  await db.query(
    `INSERT INTO seller_profiles (seller_id, store_name, slug, description)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (seller_id) DO UPDATE SET store_name = EXCLUDED.store_name`,
    [sellerId, storeName, slug, description],
  );
  return sellerId;
}

export async function ensureMarketplaceContent(db: SqlClient) {
  const adminId = await ensureUser(
    db,
    "admin@marketlane.local",
    "Admin123!",
    "Marketlane Admin",
    "super_admin",
  );
  await db.query(
    `INSERT INTO user_roles (user_id, role_id)
     SELECT $1, id FROM roles WHERE name = 'admin'
     ON CONFLICT DO NOTHING`,
    [adminId],
  );
  await ensureSeller(
    db,
    "seller@marketlane.local",
    "Seller123!",
    "North & Pine",
    "North & Pine",
    "north-and-pine",
    "Independent goods for home, travel, and daily rituals.",
  );
  await ensureUser(
    db,
    "customer@marketlane.local",
    "Customer123!",
    "Alex Rivera",
    "customer",
  );

  await db.query(
    `UPDATE hero_slides SET image_url = '/hero/storefront.jpg'
     WHERE image_url LIKE '%photo-1441986300917-64674bd600d8%'`,
  );
  await db.query(
    `UPDATE hero_slides SET image_url = '/hero/audio.jpg'
     WHERE image_url LIKE '%photo-1505740420928-5e560c06d30e%'`,
  );
  await db.query(
    `UPDATE hero_slides SET image_url = '/hero/kitchen.jpg'
     WHERE image_url LIKE '%photo-1495474472287-4d71bcdd2085%'`,
  );
  await db.query(
    `UPDATE hero_slides SET image_url = '/hero/outdoor.jpg'
     WHERE image_url LIKE '%photo-1500530855697-b586d89ba3ee%'`,
  );

  const slideCount = await db.query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM hero_slides",
  );
  if ((slideCount.rows[0]?.count ?? 0) === 0) {
    const slides = [
      [
        "Independent goods, one marketplace",
        "Audio, home, outdoor, and daily rituals from North & Pine and Harbor & Co.",
        "/hero/storefront.jpg",
        "Browse catalog",
        "/shop/products",
        0,
      ],
      [
        "Sound that fills the room",
        "Headphones, speakers, and turntables selected for everyday listening.",
        "/hero/audio.jpg",
        "Shop audio",
        "/shop/products?category=audio",
        1,
      ],
      [
        "Kitchen rituals, elevated",
        "Pour-over, espresso, and cookware for slower mornings.",
        "/hero/kitchen.jpg",
        "Shop kitchen",
        "/shop/products?category=kitchen",
        2,
      ],
      [
        "Travel light, arrive well",
        "Carry-ons, packs, and outdoor essentials from Harbor & Co.",
        "/hero/outdoor.jpg",
        "Shop outdoor",
        "/shop/products?category=outdoor",
        3,
      ],
    ] as const;
    for (const slide of slides) {
      await db.query(
        `INSERT INTO hero_slides (title, subtitle, image_url, cta_label, cta_href, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [...slide],
      );
    }
  }

  const harborId = await ensureSeller(
    db,
    "harbor@marketlane.local",
    "Seller123!",
    "Harbor & Co",
    "Harbor & Co",
    "harbor-and-co",
    "Travel, outdoor, and beauty goods from a coastal independent shop.",
  );

  const categoryRows = await db.query<{ id: string; slug: string }>(
    "SELECT id, slug FROM categories",
  );
  const categoryIds = Object.fromEntries(
    categoryRows.rows.map((row) => [row.slug, row.id]),
  );

  for (const [index, product] of extraProducts.entries()) {
    const sku = `HC-${String(index + 1).padStart(4, "0")}`;
    const inserted = await db.query<{ id: string }>(
      `INSERT INTO products (
         seller_id, category_id, name, slug, description, sku, status,
         base_price, compare_at_price, image_url, featured
       ) VALUES ($1,$2,$3,$4,$5,$6,'active',$7,$8,$9,$10)
       ON CONFLICT (slug) DO NOTHING
       RETURNING id`,
      [
        harborId,
        categoryIds[product[0]] ?? null,
        product[1],
        product[2],
        product[3],
        sku,
        product[4],
        product[5],
        product[8],
        product[7],
      ],
    );
    if (inserted.rows[0]) {
      await db.query(
        `INSERT INTO inventory (product_id, quantity_on_hand)
         VALUES ($1, $2)
         ON CONFLICT (product_id) DO NOTHING`,
        [inserted.rows[0].id, product[6]],
      );
    }
  }

  await db.query(
    `UPDATE products SET seller_id = $1
     WHERE slug IN (
       'osprey-farpoint-40','away-carry-on','yeti-rambler-26','hydro-flask-32',
       'le-labo-santal-33','dyson-airwrap','cerave-moisturizing-cream','supergoop-unseen'
     )`,
    [harborId],
  );

  const orderCount = await db.query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM orders",
  );
  if ((orderCount.rows[0]?.count ?? 0) > 0) {
    return;
  }

  const customer = await db.query<{ id: string }>(
    "SELECT id FROM users WHERE email = 'customer@marketlane.local'",
  );
  const customerId = customer.rows[0]?.id;
  if (!customerId) return;

  const catalog = await db.query<{
    id: string;
    seller_id: string;
    name: string;
    sku: string;
    base_price: string;
  }>(
    `SELECT id, seller_id, name, sku, base_price
     FROM products WHERE status = 'active'
     ORDER BY name LIMIT 12`,
  );
  if (catalog.rows.length < 3) return;

  const samples = [
    { daysAgo: 1, status: "processing", items: [0, 1] },
    { daysAgo: 2, status: "shipped", items: [2] },
    { daysAgo: 4, status: "delivered", items: [3, 4] },
    { daysAgo: 8, status: "delivered", items: [5] },
    { daysAgo: 12, status: "confirmed", items: [6, 7] },
    { daysAgo: 18, status: "delivered", items: [8] },
    { daysAgo: 27, status: "delivered", items: [9, 10] },
    { daysAgo: 40, status: "delivered", items: [11] },
  ];

  for (const [index, sample] of samples.entries()) {
    const chosen = sample.items
      .map((itemIndex) => catalog.rows[itemIndex])
      .filter(Boolean);
    const subtotal = chosen.reduce((sum, item) => sum + Number(item.base_price), 0);
    const shipping = subtotal >= 75 ? 0 : 8;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const grand = Math.round((subtotal + shipping + tax) * 100) / 100;
    const created = new Date(Date.now() - sample.daysAgo * 24 * 60 * 60 * 1000);
    const orderNumber = `ML-SEED-${String(index + 1).padStart(3, "0")}`;

    const order = await db.query<{ id: string }>(
      `INSERT INTO orders (
         customer_id, order_number, status, payment_status, subtotal, shipping_total,
         tax_total, grand_total, shipping_full_name, shipping_line1, shipping_city,
         shipping_region, shipping_postal_code, shipping_country, shipping_phone, created_at
       ) VALUES ($1,$2,$3,'paid',$4,$5,$6,$7,'Alex Rivera','418 Market Street','San Francisco','CA','94111','US','4155550148',$8)
       RETURNING id`,
      [
        customerId,
        orderNumber,
        sample.status,
        subtotal,
        shipping,
        tax,
        grand,
        created.toISOString(),
      ],
    );
    const orderId = order.rows[0].id;
    const sellerIds = [...new Set(chosen.map((item) => item.seller_id))];
    const sellerOrderIds = new Map<string, string>();
    for (const sellerId of sellerIds) {
      const sellerItems = chosen.filter((item) => item.seller_id === sellerId);
      const sellerSubtotal = sellerItems.reduce(
        (sum, item) => sum + Number(item.base_price),
        0,
      );
      const sellerOrder = await db.query<{ id: string }>(
        `INSERT INTO seller_orders (order_id, seller_id, status, subtotal, grand_total)
         VALUES ($1,$2,$3,$4,$4) RETURNING id`,
        [orderId, sellerId, sample.status, sellerSubtotal],
      );
      sellerOrderIds.set(sellerId, sellerOrder.rows[0].id);
    }
    for (const item of chosen) {
      await db.query(
        `INSERT INTO order_items (
           order_id, seller_order_id, seller_id, product_id, product_name, sku,
           unit_price, quantity, line_total
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,1,$7)`,
        [
          orderId,
          sellerOrderIds.get(item.seller_id),
          item.seller_id,
          item.id,
          item.name,
          item.sku,
          item.base_price,
        ],
      );
    }
    await db.query(
      `INSERT INTO payments (order_id, provider, provider_reference, amount, status, created_at)
       VALUES ($1,'demo',$2,$3,'paid',$4)`,
      [orderId, `demo_${orderNumber}`, grand, created.toISOString()],
    );
  }
}
