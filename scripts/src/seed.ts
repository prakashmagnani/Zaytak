import { db, oilMastersTable, addOnServicesTable, serviceProvidersTable, settingsTable } from "@workspace/db";

async function seed() {
  console.log("🌱 Seeding database...");

  // ── Settings ──────────────────────────────────────────────────────────────
  await db
    .insert(settingsTable)
    .values({ key: "zaytak_currency", value: "IQD" })
    .onConflictDoUpdate({ target: settingsTable.key, set: { value: "IQD" } });

  // ── Oil Masters ───────────────────────────────────────────────────────────
  const oils = [
    { brand: "Shell",    grade: "SP 5W30",  oilType: "SYNTHETIC"     as const, quantity: "4.00", basePrice: "65000" },
    { brand: "Shell",    grade: "SN 10W40", oilType: "SEMI_SYNTHETIC"as const, quantity: "4.00", basePrice: "48000" },
    { brand: "Shell",    grade: "SP 0W20",  oilType: "SYNTHETIC"     as const, quantity: "4.00", basePrice: "78000" },
    { brand: "Castrol",  grade: "SP 5W30",  oilType: "SYNTHETIC"     as const, quantity: "4.00", basePrice: "62000" },
    { brand: "Castrol",  grade: "SN 5W40",  oilType: "SYNTHETIC"     as const, quantity: "4.00", basePrice: "70000" },
    { brand: "Castrol",  grade: "SN 10W40", oilType: "SEMI_SYNTHETIC"as const, quantity: "4.00", basePrice: "46000" },
    { brand: "Mobil 1",  grade: "SP 5W30",  oilType: "SYNTHETIC"     as const, quantity: "5.00", basePrice: "82000" },
    { brand: "Mobil 1",  grade: "SP 0W40",  oilType: "SYNTHETIC"     as const, quantity: "5.00", basePrice: "92000" },
    { brand: "Mobil 1",  grade: "SN 10W40", oilType: "SEMI_SYNTHETIC"as const, quantity: "4.00", basePrice: "58000" },
    { brand: "Total",    grade: "SP 5W30",  oilType: "SYNTHETIC"     as const, quantity: "4.00", basePrice: "60000" },
    { brand: "Total",    grade: "SN 10W40", oilType: "MINERAL"       as const, quantity: "4.00", basePrice: "44000" },
    { brand: "Total",    grade: "SN 5W40",  oilType: "SYNTHETIC"     as const, quantity: "4.00", basePrice: "68000" },
    { brand: "Valvoline",grade: "SP 5W30",  oilType: "SYNTHETIC"     as const, quantity: "5.00", basePrice: "72000" },
    { brand: "Valvoline",grade: "SN 10W40", oilType: "SEMI_SYNTHETIC"as const, quantity: "5.00", basePrice: "52000" },
  ];

  for (const oil of oils) {
    await db
      .insert(oilMastersTable)
      .values(oil)
      .onConflictDoNothing();
  }
  console.log(`✓ ${oils.length} oil masters seeded`);

  // ── Add-On Services ───────────────────────────────────────────────────────
  const addons = [
    { name: "Oil Filter Replacement",      serviceType: "OIL_FILTER_REPLACEMENT"      as const, globalPrice: "12000" },
    { name: "AC Filter Replacement",       serviceType: "AC_FILTER_REPLACEMENT"       as const, globalPrice: "18000" },
    { name: "Computerised Engine Check",   serviceType: "COMPUTERISED_ENGINE_CHECK"   as const, globalPrice: "15000" },
  ];

  for (const addon of addons) {
    await db
      .insert(addOnServicesTable)
      .values(addon)
      .onConflictDoNothing();
  }
  console.log(`✓ ${addons.length} add-on services seeded`);

  // ── Service Providers ─────────────────────────────────────────────────────
  const providers = [
    {
      name: "Al Faris Auto Service",
      address: "Karada District, Baghdad",
      latitude: "33.3152000",
      longitude: "44.3661000",
      contactPersonName: "Ahmed Al-Faris",
      contactMobile: "07700000001",
      defaultRating: "4.80",
      reviewCount: 312,
      workingHoursStart: "07:00",
      workingHoursEnd: "22:00",
      commissionType: "PERCENTAGE" as const,
      commissionPct: "10.00",
      basePrice: "18000",
      totalLitres: "4L",
      distanceKm: "0.8 km",
      isShopOpen: true,
    },
    {
      name: "Quick Lube Center",
      address: "Al-Jadriya, Baghdad",
      latitude: "33.2900000",
      longitude: "44.3700000",
      contactPersonName: "Hassan Al-Qureishi",
      contactMobile: "07700000002",
      defaultRating: "4.50",
      reviewCount: 198,
      workingHoursStart: "08:00",
      workingHoursEnd: "21:00",
      commissionType: "PERCENTAGE" as const,
      commissionPct: "10.00",
      basePrice: "15000",
      totalLitres: "4L",
      distanceKm: "1.4 km",
      isShopOpen: true,
    },
    {
      name: "ProCare Auto Workshop",
      address: "Mansour District, Baghdad",
      latitude: "33.3400000",
      longitude: "44.3500000",
      contactPersonName: "Khalid Mansouri",
      contactMobile: "07700000003",
      defaultRating: "4.60",
      reviewCount: 87,
      workingHoursStart: "07:30",
      workingHoursEnd: "20:30",
      commissionType: "PERCENTAGE" as const,
      commissionPct: "10.00",
      basePrice: "16000",
      totalLitres: "4L",
      distanceKm: "2.1 km",
      isShopOpen: true,
    },
    {
      name: "Midas Service Center",
      address: "Al-Arasat, Baghdad",
      latitude: "33.3050000",
      longitude: "44.3800000",
      contactPersonName: "Omar Al-Arasat",
      contactMobile: "07700000004",
      defaultRating: "4.30",
      reviewCount: 245,
      workingHoursStart: "08:00",
      workingHoursEnd: "22:00",
      commissionType: "PERCENTAGE" as const,
      commissionPct: "10.00",
      basePrice: "20000",
      totalLitres: "4L",
      distanceKm: "3.5 km",
      isShopOpen: false,
    },
  ];

  for (const p of providers) {
    await db
      .insert(serviceProvidersTable)
      .values(p)
      .onConflictDoUpdate({
        target: serviceProvidersTable.contactMobile,
        set: { name: p.name, address: p.address },
      });
  }
  console.log(`✓ ${providers.length} service providers seeded`);
  console.log("\n🎉 Seed complete!");
  console.log("\nProvider login phones (OTP: 123456):");
  providers.forEach((p) => console.log(`  ${p.name}: ${p.contactMobile}`));
}

seed().catch(console.error).finally(() => process.exit(0));
