import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // HS codes — real 6-digit World Customs Organization (Harmonized System)
  // codes, the internationally standardized level shared across all
  // countries (each country then adds its own extra digits on top). Covers
  // the product categories this marketplace lists against
  // (PRODUCT_CATEGORIES in apps/web/src/utils/shared/constants.util.ts).
  // requiresLicense flags common export-controlled categories (pharma,
  // chemicals, arms, dual-use electronics, live animals) — not exhaustive,
  // just a reasonable default for the compliance demo.
  await prisma.hsCode.createMany({
    skipDuplicates: true,
    data: [
      // Ch 01-05 — Live animals & animal products
      { code: "0101.21", description: "Live horses, pure-bred breeding animals", chapter: "01", requiresLicense: true },
      { code: "0102.29", description: "Live bovine animals, other than pure-bred breeding", chapter: "01", requiresLicense: true },
      { code: "0103.92", description: "Live swine, weighing 50kg or more", chapter: "01", requiresLicense: true },
      { code: "0106.19", description: "Other live mammals", chapter: "01", requiresLicense: true },
      { code: "0301.11", description: "Live ornamental freshwater fish", chapter: "03", requiresLicense: false },
      { code: "0302.11", description: "Fresh or chilled trout", chapter: "03", requiresLicense: false },
      { code: "0303.79", description: "Frozen fish, other", chapter: "03", requiresLicense: false },
      { code: "0304.71", description: "Frozen cod fillets", chapter: "03", requiresLicense: false },
      { code: "0306.16", description: "Frozen cold-water shrimps and prawns", chapter: "03", requiresLicense: false },
      { code: "0407.21", description: "Fresh eggs of fowls, in shell", chapter: "04", requiresLicense: false },
      { code: "0401.20", description: "Milk and cream, fat content 1-6%", chapter: "04", requiresLicense: false },
      { code: "0406.90", description: "Cheese, other", chapter: "04", requiresLicense: false },
      { code: "0409.00", description: "Natural honey", chapter: "04", requiresLicense: false },

      // Ch 06-14 — Vegetable products
      { code: "0603.11", description: "Fresh cut roses and buds", chapter: "06", requiresLicense: false },
      { code: "0701.90", description: "Potatoes, fresh or chilled, other", chapter: "07", requiresLicense: false },
      { code: "0702.00", description: "Tomatoes, fresh or chilled", chapter: "07", requiresLicense: false },
      { code: "0709.60", description: "Fresh or chilled peppers", chapter: "07", requiresLicense: false },
      { code: "0803.90", description: "Bananas, fresh or dried", chapter: "08", requiresLicense: false },
      { code: "0804.50", description: "Fresh mangoes, mangosteens and guavas", chapter: "08", requiresLicense: false },
      { code: "0805.10", description: "Fresh or dried oranges", chapter: "08", requiresLicense: false },
      { code: "0806.10", description: "Fresh grapes", chapter: "08", requiresLicense: false },
      { code: "0901.11", description: "Coffee, not roasted, not decaffeinated", chapter: "09", requiresLicense: false },
      { code: "0901.12", description: "Coffee, not roasted, decaffeinated", chapter: "09", requiresLicense: false },
      { code: "0901.21", description: "Coffee, roasted, not decaffeinated", chapter: "09", requiresLicense: false },
      { code: "0902.10", description: "Green tea in packages not exceeding 3kg", chapter: "09", requiresLicense: false },
      { code: "0904.11", description: "Pepper, neither crushed nor ground", chapter: "09", requiresLicense: false },
      { code: "0906.11", description: "Cinnamon and cinnamon-tree flowers, not crushed", chapter: "09", requiresLicense: false },
      { code: "0910.11", description: "Ginger, neither crushed nor ground", chapter: "09", requiresLicense: false },
      { code: "1001.99", description: "Wheat, other than durum", chapter: "10", requiresLicense: false },
      { code: "1006.30", description: "Semi-milled or wholly milled rice", chapter: "10", requiresLicense: false },
      { code: "1101.00", description: "Wheat or meslin flour", chapter: "11", requiresLicense: false },
      { code: "1201.90", description: "Soybeans, other than seed", chapter: "12", requiresLicense: false },
      { code: "1202.42", description: "Groundnuts, shelled, not roasted", chapter: "12", requiresLicense: false },
      { code: "1701.99", description: "Refined cane or beet sugar", chapter: "17", requiresLicense: false },
      { code: "1801.00", description: "Cocoa beans, whole or broken, raw or roasted", chapter: "18", requiresLicense: false },

      // Ch 15-24 — Fats, oils, foodstuffs, beverages, tobacco
      { code: "1507.90", description: "Soybean oil, refined", chapter: "15", requiresLicense: false },
      { code: "1511.90", description: "Palm oil, refined", chapter: "15", requiresLicense: false },
      { code: "1517.90", description: "Margarine and other edible fats preparations", chapter: "15", requiresLicense: false },
      { code: "1602.32", description: "Prepared or preserved meat of fowls", chapter: "16", requiresLicense: false },
      { code: "1806.32", description: "Chocolate blocks/slabs/bars, not filled", chapter: "18", requiresLicense: false },
      { code: "1902.19", description: "Uncooked pasta, not stuffed", chapter: "19", requiresLicense: false },
      { code: "1905.90", description: "Bread, pastry, cakes, biscuits", chapter: "19", requiresLicense: false },
      { code: "2009.11", description: "Frozen orange juice, unfermented", chapter: "20", requiresLicense: false },
      { code: "2103.20", description: "Tomato ketchup and other tomato sauces", chapter: "21", requiresLicense: false },
      { code: "2201.10", description: "Mineral waters and aerated waters", chapter: "22", requiresLicense: false },
      { code: "2204.21", description: "Wine of fresh grapes, in containers ≤2L", chapter: "22", requiresLicense: true },
      { code: "2208.30", description: "Whiskies", chapter: "22", requiresLicense: true },
      { code: "2402.20", description: "Cigarettes containing tobacco", chapter: "24", requiresLicense: true },

      // Ch 25-27 — Minerals, fuels
      { code: "2501.00", description: "Salt and pure sodium chloride", chapter: "25", requiresLicense: false },
      { code: "2523.29", description: "Portland cement, other than white", chapter: "25", requiresLicense: false },
      { code: "2710.19", description: "Petroleum oils, other than crude", chapter: "27", requiresLicense: true },
      { code: "2711.11", description: "Natural gas, liquefied", chapter: "27", requiresLicense: true },

      // Ch 28-38 — Chemicals
      { code: "2803.00", description: "Carbon (carbon blacks and other forms)", chapter: "28", requiresLicense: false },
      { code: "2836.20", description: "Disodium carbonate (soda ash)", chapter: "28", requiresLicense: false },
      { code: "2915.21", description: "Acetic acid", chapter: "29", requiresLicense: true },
      { code: "3003.90", description: "Medicaments, not measured doses", chapter: "30", requiresLicense: true },
      { code: "3004.90", description: "Medicaments, measured doses", chapter: "30", requiresLicense: true },
      { code: "3004.20", description: "Medicaments containing antibiotics", chapter: "30", requiresLicense: true },
      { code: "3005.10", description: "Adhesive dressings and other articles", chapter: "30", requiresLicense: false },
      { code: "3102.10", description: "Urea, as fertilizer", chapter: "31", requiresLicense: false },
      { code: "3208.90", description: "Paints and varnishes, non-aqueous", chapter: "32", requiresLicense: false },
      { code: "3304.99", description: "Beauty or make-up preparations", chapter: "33", requiresLicense: false },
      { code: "3401.11", description: "Toilet soap, in bars", chapter: "34", requiresLicense: false },
      { code: "3808.91", description: "Insecticides, put up for retail sale", chapter: "38", requiresLicense: true },

      // Ch 39-40 — Plastics, rubber
      { code: "3901.10", description: "Polyethylene, specific gravity < 0.94", chapter: "39", requiresLicense: false },
      { code: "3920.20", description: "Plastic sheets/film, of polymers of propylene", chapter: "39", requiresLicense: false },
      { code: "3923.21", description: "Sacks and bags of polymers of ethylene", chapter: "39", requiresLicense: false },
      { code: "3926.90", description: "Other articles of plastics", chapter: "39", requiresLicense: false },
      { code: "4011.10", description: "New pneumatic tyres, of rubber, for cars", chapter: "40", requiresLicense: false },
      { code: "4015.19", description: "Gloves of vulcanized rubber, other", chapter: "40", requiresLicense: false },

      // Ch 41-43 — Hides, leather
      { code: "4104.11", description: "Tanned bovine hides, full grain", chapter: "41", requiresLicense: false },
      { code: "4202.22", description: "Handbags with outer surface of plastic sheeting", chapter: "42", requiresLicense: false },

      // Ch 44-49 — Wood, paper
      { code: "4407.11", description: "Coniferous wood, sawn or chipped", chapter: "44", requiresLicense: false },
      { code: "4409.10", description: "Coniferous wood, continuously shaped", chapter: "44", requiresLicense: false },
      { code: "4802.56", description: "Paper for printing/writing, weighing 40-150g/m²", chapter: "48", requiresLicense: false },
      { code: "4819.10", description: "Cartons, boxes and cases of corrugated paper", chapter: "48", requiresLicense: false },
      { code: "4901.99", description: "Printed books, other", chapter: "49", requiresLicense: false },

      // Ch 50-63 — Textiles
      { code: "5201.00", description: "Cotton, not carded or combed", chapter: "52", requiresLicense: false },
      { code: "5208.52", description: "Woven cotton fabrics, printed, plain weave", chapter: "52", requiresLicense: false },
      { code: "5407.61", description: "Woven fabrics of polyester filament yarn", chapter: "54", requiresLicense: false },
      { code: "6006.10", description: "Knitted or crocheted fabrics of wool", chapter: "60", requiresLicense: false },
      { code: "6101.20", description: "Men's overcoats, knitted, of cotton", chapter: "61", requiresLicense: false },
      { code: "6109.10", description: "T-shirts and vests, knitted, of cotton", chapter: "61", requiresLicense: false },
      { code: "6110.20", description: "Jerseys and pullovers, knitted, of cotton", chapter: "61", requiresLicense: false },
      { code: "6203.42", description: "Men's trousers of cotton", chapter: "62", requiresLicense: false },
      { code: "6204.62", description: "Women's trousers of cotton", chapter: "62", requiresLicense: false },
      { code: "6205.20", description: "Men's shirts of cotton", chapter: "62", requiresLicense: false },
      { code: "6211.42", description: "Women's other garments of cotton", chapter: "62", requiresLicense: false },
      { code: "6302.60", description: "Toilet and kitchen linen, of cotton terry fabric", chapter: "63", requiresLicense: false },
      { code: "6304.92", description: "Other furnishing articles, of cotton, not knitted", chapter: "63", requiresLicense: false },

      // Ch 64-67 — Footwear, headgear
      { code: "6403.99", description: "Footwear with leather uppers, other", chapter: "64", requiresLicense: false },
      { code: "6404.11", description: "Sports footwear with textile uppers", chapter: "64", requiresLicense: false },

      // Ch 68-70 — Stone, ceramic, glass
      { code: "6802.93", description: "Worked granite, monumental/building stone", chapter: "68", requiresLicense: false },
      { code: "6910.10", description: "Ceramic sinks, wash basins (porcelain/china)", chapter: "69", requiresLicense: false },
      { code: "7013.49", description: "Glassware for table/kitchen use, other", chapter: "70", requiresLicense: false },

      // Ch 71 — Precious stones/metals
      { code: "7102.31", description: "Non-industrial diamonds, unworked", chapter: "71", requiresLicense: true },
      { code: "7113.19", description: "Jewellery of precious metal, other", chapter: "71", requiresLicense: true },

      // Ch 72-83 — Base metals
      { code: "7213.91", description: "Bars and rods, hot-rolled, of iron/steel", chapter: "72", requiresLicense: false },
      { code: "7308.90", description: "Structures and parts of iron/steel", chapter: "73", requiresLicense: false },
      { code: "7318.15", description: "Threaded bolts and screws, of iron/steel", chapter: "73", requiresLicense: false },
      { code: "7411.10", description: "Copper tubes and pipes", chapter: "74", requiresLicense: false },
      { code: "7606.11", description: "Aluminium plates/sheets, rectangular, not alloyed", chapter: "76", requiresLicense: false },

      // Ch 84-85 — Machinery, electrical
      { code: "8407.34", description: "Reciprocating piston engines, >1000cc", chapter: "84", requiresLicense: false },
      { code: "8408.20", description: "Diesel engines for vehicle propulsion", chapter: "84", requiresLicense: false },
      { code: "8414.51", description: "Table, floor and wall fans", chapter: "84", requiresLicense: false },
      { code: "8418.10", description: "Combined refrigerator-freezers", chapter: "84", requiresLicense: false },
      { code: "8421.23", description: "Oil or petrol filters for internal combustion engines", chapter: "84", requiresLicense: false },
      { code: "8443.32", description: "Printers, capable of connecting to computer/network", chapter: "84", requiresLicense: false },
      { code: "8471.30", description: "Portable digital automatic data processing machines", chapter: "84", requiresLicense: false },
      { code: "8471.60", description: "Input or output units for computers", chapter: "84", requiresLicense: false },
      { code: "8481.80", description: "Taps, cocks, valves for pipes/tanks", chapter: "84", requiresLicense: false },
      { code: "8501.10", description: "Electric motors, output ≤37.5W", chapter: "85", requiresLicense: false },
      { code: "8504.40", description: "Static converters (power adapters)", chapter: "85", requiresLicense: false },
      { code: "8507.60", description: "Lithium-ion accumulators (batteries)", chapter: "85", requiresLicense: true },
      { code: "8517.12", description: "Telephones for cellular networks (mobile phones)", chapter: "85", requiresLicense: false },
      { code: "8517.62", description: "Machines for reception/transmission of data (routers)", chapter: "85", requiresLicense: true },
      { code: "8518.30", description: "Headphones and earphones", chapter: "85", requiresLicense: false },
      { code: "8523.51", description: "Solid-state non-volatile storage devices (USB/SSD)", chapter: "85", requiresLicense: false },
      { code: "8528.72", description: "Television reception apparatus, colour", chapter: "85", requiresLicense: false },
      { code: "8536.50", description: "Electrical switches, ≤1000V", chapter: "85", requiresLicense: false },
      { code: "8541.42", description: "Photovoltaic cells assembled in modules (solar panels)", chapter: "85", requiresLicense: false },
      { code: "8542.31", description: "Electronic integrated circuits, processors/controllers", chapter: "85", requiresLicense: true },
      { code: "8544.42", description: "Electric conductors, fitted with connectors, ≤1000V", chapter: "85", requiresLicense: false },

      // Ch 86-89 — Vehicles, vessels, aircraft
      { code: "8703.23", description: "Motor cars, spark-ignition, 1500-3000cc", chapter: "87", requiresLicense: false },
      { code: "8704.21", description: "Motor vehicles for goods transport, diesel, ≤5t", chapter: "87", requiresLicense: false },
      { code: "8711.20", description: "Motorcycles, 50-250cc", chapter: "87", requiresLicense: false },
      { code: "8714.91", description: "Bicycle frames and forks", chapter: "87", requiresLicense: false },
      { code: "8716.35", description: "Trailers, self-loading/unloading, for agriculture", chapter: "87", requiresLicense: false },
      { code: "8802.30", description: "Airplanes, unladen weight 2000-15000kg", chapter: "88", requiresLicense: true },

      // Ch 90-92 — Optical, medical, precision instruments
      { code: "9018.90", description: "Other instruments/appliances for medical use", chapter: "90", requiresLicense: true },
      { code: "9021.31", description: "Artificial joints (orthopaedic appliances)", chapter: "90", requiresLicense: true },
      { code: "9025.19", description: "Thermometers, other than combined", chapter: "90", requiresLicense: false },
      { code: "9102.11", description: "Wrist-watches, electrically operated", chapter: "91", requiresLicense: false },

      // Ch 93 — Arms and ammunition (export-controlled)
      { code: "9302.00", description: "Revolvers and pistols", chapter: "93", requiresLicense: true },
      { code: "9306.30", description: "Cartridges and parts thereof", chapter: "93", requiresLicense: true },

      // Ch 94-96 — Furniture, toys, misc manufactured
      { code: "9401.61", description: "Upholstered seats with wooden frames", chapter: "94", requiresLicense: false },
      { code: "9403.60", description: "Other wooden furniture", chapter: "94", requiresLicense: false },
      { code: "9405.42", description: "Electric lamps and lighting fittings, LED", chapter: "94", requiresLicense: false },
      { code: "9503.00", description: "Tricycles, scooters, toys, dolls", chapter: "95", requiresLicense: false },
      { code: "9506.62", description: "Inflatable balls (footballs, basketballs)", chapter: "95", requiresLicense: false },
      { code: "9608.10", description: "Ball point pens", chapter: "96", requiresLicense: false },
    ],
  });

  // Sample restricted countries
  await prisma.restrictedCountry.createMany({
    skipDuplicates: true,
    data: [
      { countryCode: "KP", reason: "Comprehensive trade sanctions", isActive: true },
      { countryCode: "IR", reason: "Export restrictions apply", isActive: true },
      { countryCode: "SY", reason: "Trade sanctions in effect", isActive: true },
    ],
  });

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
