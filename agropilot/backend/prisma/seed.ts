import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@agropilot.local' },
    update: {},
    create: { email: 'admin@agropilot.local', password, name: 'Super Admin', role: 'SUPER_ADMIN' }
  });

  const owner = await prisma.user.upsert({
    where: { email: 'owner@agropilot.local' },
    update: {},
    create: { email: 'owner@agropilot.local', password, name: 'Farm Owner', role: 'FARM_OWNER' }
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@agropilot.local' },
    update: {},
    create: { email: 'manager@agropilot.local', password, name: 'Farm Manager', role: 'FARM_MANAGER' }
  });

  const farm = await prisma.farm.upsert({
    where: { name: 'Sunrise Agro Estate' },
    update: {},
    create: {
      name: 'Sunrise Agro Estate',
      ownerId: owner.id,
      sizeInHa: 42.5,
      location: { latitude: -1.2921, longitude: 36.8219 },
    },
  });

  const poultrySection = await prisma.farmSection.upsert({
    where: { id: 'section-poultry-1' },
    update: {},
    create: {
      id: 'section-poultry-1',
      name: 'Poultry Unit',
      farmId: farm.id,
      size: 1.8,
      capacity: 1200,
      gps: { lat: -1.293, lng: 36.822 },
      managerId: manager.id,
    },
  });

  const maizeSection = await prisma.farmSection.upsert({
    where: { id: 'section-maize-1' },
    update: {},
    create: {
      id: 'section-maize-1',
      name: 'Maize Field A',
      farmId: farm.id,
      size: 12,
      capacity: 1,
      gps: { lat: -1.294, lng: 36.823 },
      managerId: manager.id,
    },
  });

  const animalCategoryNames = [
    'Poultry',
    'Cattle',
    'Goats',
    'Sheep',
    'Pigs',
    'Rabbits',
    'Fish',
    'Camels',
    'Donkeys',
    'Bees',
  ];

  const cropCategoryNames = [
    'Maize',
    'Beans',
    'Tomatoes',
    'Potatoes',
    'Onions',
    'Wheat',
    'Rice',
    'Coffee',
    'Tea',
    'Bananas',
    'Avocados',
    'Kale',
    'Spinach',
    'Cabbage',
    'Fruits',
    'Legumes',
  ];

  const animalCategories: Record<string, any> = {};
  for (const name of animalCategoryNames) {
    animalCategories[name] = await prisma.animalCategory.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} breeds for African agriculture.`, localNames: { sw: name } },
    });
  }

  const cropCategories: Record<string, any> = {};
  for (const name of cropCategoryNames) {
    cropCategories[name] = await prisma.cropCategory.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} varieties for local and export farming.`, localNames: { sw: name } },
    });
  }

  const breedTemplates = [
    { category: 'Poultry', names: ['Kienyeji', 'Broiler', 'Layer', 'Kenbro', 'Sasso', 'Kuroiler', 'Rainbow Rooster', 'White Leghorn', 'Rhode Island Red', 'Sussex'] },
    { category: 'Cattle', names: ['Friesian', 'Ayrshire', 'Guernsey', 'Jersey', 'Holstein', 'Boran', 'Ankole', 'Sahiwal', 'Bali', 'Afrikaner'] },
    { category: 'Goats', names: ['Galla', 'Boer', 'Toggenburg', 'Alpine', 'Nubian', 'Saanen', 'Kiko', 'Jamunapari', 'Small East African', 'Anglo-Nubian'] },
    { category: 'Sheep', names: ['Dorper', 'Merino', 'Red Maasai', 'Somali', 'Blackhead Persian', 'Katahdin', 'Dorper White', 'Poll Dorset', 'Texel', 'Awassi'] },
    { category: 'Pigs', names: ['Large White', 'Landrace', 'Duroc', 'Large Black', 'Berkshire', 'Tamworth', 'Hampshire', 'Yorkshire', 'Chester White', 'Polish Landrace'] },
    { category: 'Rabbits', names: ['New Zealand White', 'Chinchilla', 'Rex', 'Flemish Giant', 'Californian', 'Holland Lop'] },
    { category: 'Fish', names: ['Tilapia', 'Catfish', 'Nile Perch', 'African Mud Catfish'] },
    { category: 'Camels', names: ['Dromedary', 'Bactrian', 'Somali Dromedary'] },
    { category: 'Donkeys', names: ['African Wild', 'Somali', 'Nubian'] },
    { category: 'Bees', names: ['Italian', 'Carniolan', 'Africanized', 'Kenyan Top Bar'] },
  ];

  let breedCount = 0;
  for (const template of breedTemplates) {
    const category = animalCategories[template.category];
    for (const name of template.names) {
      breedCount += 1;
      await prisma.animalBreed.upsert({
        where: { categoryId_name: { categoryId: category.id, name } },
        update: {},
        create: {
          categoryId: category.id,
          name,
          classification: template.category === 'Fish' ? 'Aquaculture species' : 'Livestock',
          maturityDays: 30 + (breedCount % 12) * 10,
          averageWeight: 10 + (breedCount % 10) * 4,
          feedConversionRatio: 2 + (breedCount % 5) * 0.5,
          vaccinationSchedule: [{ day: 7, vaccine: 'Newcastle' }],
          recommendedTemperature: '18-30°C',
          averageProductionRate: 'Standard',
          mortalityRiskProfile: breedCount % 4 === 0 ? 'Moderate' : 'Low',
          description: `${name} breed used widely in African farming systems.`,
          purpose: template.category === 'Poultry' ? (breedCount % 2 === 0 ? 'Meat' : 'Eggs') : template.category,
          climateSuitability: 'Tropical',
          diseaseSusceptibility: breedCount % 3 === 0 ? 'Moderate' : 'Low',
          growthPeriod: `${30 + (breedCount % 12) * 10} days`,
          imageUrl: '',
          localNames: { sw: name },
        },
      });
    }
  }

  const varietyTemplates = [
    { category: 'Maize', names: ['Bazoka', 'H614', 'H6213', 'DK8031', 'Pioneer 30G19', 'PH4', 'WH505', 'Katumani'] },
    { category: 'Beans', names: ['Nuru', 'Rose Coco', 'Kenya Kirinyaga', 'Mwitemania'] },
    { category: 'Tomatoes', names: ['Roma', 'Mtukuna', 'F1 Hybrid', 'Cherry Red'] },
    { category: 'Potatoes', names: ['Shangi', 'Dutch Robjin', 'CIP 380153.22', 'Kifumbira'] },
    { category: 'Onions', names: ['Red Creole', 'Texas Grano', 'Bombay Red', 'White Lisbon'] },
    { category: 'Wheat', names: ['Kiritimati', 'Robin', 'Pasa'] },
    { category: 'Rice', names: ['SARO 5', 'IR 2793-80-1', 'NERICA 4', 'NERICA 10'] },
    { category: 'Coffee', names: ['SL28', 'SL34', 'K7', 'Ruiru 11'] },
    { category: 'Tea', names: ['Clone 6/8', 'Clone 206', 'TK 14'] },
    { category: 'Bananas', names: ['Cavendish', 'Apple', 'FHIA-17', 'Musa acuminata'] },
    { category: 'Avocados', names: ['Hass', 'Fuerte', 'Ettinger', 'Pinkerton'] },
    { category: 'Kale', names: ['Siberian', 'Red Russian', 'Vates'] },
    { category: 'Spinach', names: ['Bloomsdale', 'Tenda'] },
    { category: 'Cabbage', names: ['Globe', 'Savoy', 'F1 Hybrid'] },
    { category: 'Fruits', names: ['Mango Kent', 'Mango Apple', 'Jackfruit', 'Pawpaw Solo'] },
    { category: 'Legumes', names: ['Mucuna', 'Pigeon Pea', 'Cowpea', 'Groundnut'] },
  ];

  let varietyCount = 0;
  for (const template of varietyTemplates) {
    const category = cropCategories[template.category];
    for (const name of template.names) {
      varietyCount += 1;
      await prisma.cropVariety.upsert({
        where: { categoryId_name: { categoryId: category.id, name } },
        update: {},
        create: {
          categoryId: category.id,
          name,
          maturityDays: 70 + (varietyCount % 6) * 10,
          yieldPotential: `${3 + (varietyCount % 5)} t/ha`,
          droughtTolerance: varietyCount % 3 === 0 ? 'High' : 'Medium',
          diseaseResistance: varietyCount % 4 === 0 ? 'High' : 'Moderate',
          suitableAltitude: varietyCount % 2 === 0 ? '1200-1800m' : '800-1400m',
          rainfallRequirements: varietyCount % 2 === 0 ? '600-900mm' : '800-1200mm',
          seedRatePerAcre: '20kg',
          fertilizerRecommendations: [{ stage: 'Establishment', fertilizer: 'NPK 17-17-17', rate: '100kg/ha' }, { stage: 'Growth', fertilizer: 'CAN', rate: '50kg/ha' }],
          expectedHarvest: 'Good',
          marketDemandScore: 6 + (varietyCount % 4),
          soilCompatibility: 'Loam to sandy loam',
          description: `${name} is a reliable variety for regional smallholder production.`,
          imageUrl: '',
          localNames: { sw: name },
        },
      });
    }
  }

  const referenceBreed = await prisma.animalBreed.findFirst({ where: { name: 'Broiler' } });
  const referenceVariety = await prisma.cropVariety.findFirst({ where: { name: 'Bazoka' } });

  await prisma.cropCycle.upsert({
    where: { id: 'agropilot-cropcycle-1' },
    update: {},
    create: {
      id: 'agropilot-cropcycle-1',
      name: 'Bazoka Maize Cycle',
      sectionId: maizeSection.id,
      variety: referenceVariety?.name || 'Bazoka',
      cropVarietyId: referenceVariety?.id,
      plantingDate: new Date(new Date().setDate(new Date().getDate() - 34)),
      expectedMaturityDays: referenceVariety?.maturityDays || 90,
      fertilizerSchedule: [{ stage: 'Establishment', fertilizer: 'NPK 17-17-17', date: new Date().toISOString() }],
      irrigationLogs: [{ date: new Date().toISOString(), amount: '20mm', note: 'Drip irrigation' }],
      pestRecords: [{ date: new Date().toISOString(), issue: 'Armyworm', action: 'Spot treatment' }],
      harvestRecords: [],
    },
  });

  if (referenceBreed) {
    await prisma.livestockBatch.upsert({
      where: { id: 'agropilot-livestock-1' },
      update: {},
      create: {
        id: 'agropilot-livestock-1',
        name: 'Broiler Starter Batch',
        species: 'Broiler',
        breed: referenceBreed.name,
        animalBreedId: referenceBreed.id,
        batchSize: 550,
        sectionId: poultrySection.id,
        birthDate: new Date(new Date().setDate(new Date().getDate() - 14)),
        vaccinationSchedule: [{ day: 7, vaccine: 'Newcastle' }, { day: 14, vaccine: 'Gumboro' }],
        mortalityLogs: [{ date: new Date().toISOString(), count: 1, reason: 'Heat stress' }],
        weightLogs: [{ date: new Date().toISOString(), averageWeightKg: 0.70 }],
        productionRecords: [{ date: new Date().toISOString(), eggs: 0, milkLiters: 0 }],
      },
    });
  }

  await prisma.inventory.upsert({
    where: { id: 'inventory-seed-maize' },
    update: {},
    create: {
      id: 'inventory-seed-maize',
      name: 'Bazoka Maize Seed',
      category: 'Seeds',
      quantity: 180,
      unit: 'kg',
      minThreshold: 50,
      unitPrice: 3.2,
      supplier: 'AgroSeed Kenya',
      farmId: farm.id,
      usageLogs: [{ delta: -30, note: 'Sown into maize field', at: new Date().toISOString() }],
    },
  });

  await prisma.expense.create({ data: { farmId: farm.id, category: 'Feed', amount: 920, notes: 'Broiler starter feed and vaccines', occurredAt: new Date() } });
  await prisma.revenue.create({ data: { farmId: farm.id, source: 'Local market maize pre-sale', amount: 1200, occurredAt: new Date() } });

  await prisma.task.create({ data: { title: 'Inspect maize crop for pests', description: 'Check for armyworm and cutworm damage in the Bazoka plot.', farmId: farm.id, assignedToId: manager.id, dueDate: new Date(new Date().setDate(new Date().getDate() + 1)), status: 'PENDING', attachments: [] } });

  await prisma.notification.create({ data: { userId: manager.id, farmId: farm.id, type: 'recommendation', payload: { message: 'Bazoka maize needs moisture management for the next 5 days.' }, read: false } });

  await prisma.weatherLog.create({ data: { farmId: farm.id, source: 'simulated', data: { temperature: 29, humidity: 70, rainfall: 20, rainfall_probability: 40, wind: 7 }, loggedAt: new Date() } });

  console.log('Seed complete with animal breeds, crop varieties and farm demonstration records.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
}).finally(() => prisma.$disconnect());
