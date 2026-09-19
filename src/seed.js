import bcrypt from 'bcryptjs'
import db from './models'

export async function seedDesk() {
  const email = (process.env.ADMIN_EMAIL || 'admin@naall.ng').toLowerCase()
  const password = process.env.ADMIN_PASSWORD || 'NaallDesk!26'
  const existing = await db.User.findOne({ where: { email } })
  if (!existing) {
    const hash = await bcrypt.hash(password, 10)
    await db.User.create({
      firstname: 'Desk',
      lastname: 'Admin',
      username: 'admin',
      email,
      password: hash,
      role: 'admin',
    })
    console.log(`Seeded admin ${email}`)
  } else if (existing.role !== 'admin') {
    await existing.update({ role: 'admin' })
  }

  const popup = await db.Setting.findByPk('popup')
  if (!popup) {
    await db.Setting.create({
      key: 'popup',
      value: JSON.stringify({
        enabled: false,
        title: '',
        message: '',
        code: '',
        buttonText: 'Continue',
        buttonLink: '/',
        dismissHours: 24,
        maxPerDay: 2,
        delaySeconds: 4,
      }),
    })
  }
  const commission = await db.Setting.findByPk('commission')
  if (!commission) {
    await db.Setting.create({
      key: 'commission',
      value: JSON.stringify({ enabled: false, flightsPercent: 0, hotelsPercent: 0 }),
    })
  }

  const packCount = await db.Package.count()
  if (packCount === 0) {
    const packages = [
      {
        id: 'haram-walk-7',
        title: 'Haram walk',
        location: 'Lagos · Makkah · Madinah',
        tier: 'economy',
        price: 2480000,
        duration: '7 nights',
        nights: 7,
        includes: ['Return flights', 'Umrah visa help', 'Hotel near Haram', 'Jeddah / Madinah transfers'],
        hotelInfo: '3-star walking distance in Makkah, 3-star Madinah.',
        description: 'Makkah and Madinah, walking distance in Makkah',
        image: '/images/destinations/makkah.jpg',
        recommended: false,
        makkahNights: 4,
        madinahNights: 3,
        stars: 3,
      },
      {
        id: 'near-haram-10',
        title: 'Near Haram',
        location: 'Lagos · Makkah · Madinah',
        tier: 'luxury',
        price: 3285000,
        duration: '10 nights',
        nights: 10,
        includes: ['Return flights', 'Umrah visa help', '4-star Makkah & Madinah', 'Ziyarah in both cities'],
        hotelInfo: '4-star hotels near the Haramain.',
        description: 'A quieter 10-night desk pick',
        image: '/images/destinations/makkah.jpg',
        recommended: true,
        makkahNights: 6,
        madinahNights: 4,
        stars: 4,
      },
      {
        id: 'gold-haram-14',
        title: 'Gold Haram',
        location: 'Abuja · Makkah · Madinah',
        tier: 'premium',
        price: 4890000,
        duration: '14 nights',
        nights: 14,
        includes: ['Return flights', 'Umrah visa help', '5-star hotels', 'Private transfers'],
        hotelInfo: '5-star Makkah and Madinah, closer to the Haramain.',
        description: 'Two weeks, closer to the Haramain',
        image: '/images/destinations/madinah.jpg',
        recommended: true,
        makkahNights: 8,
        madinahNights: 6,
        stars: 5,
      },
      {
        id: 'extended-21',
        title: 'Extended stay',
        location: 'Kano · Makkah · Madinah',
        tier: 'luxury',
        price: 5620000,
        duration: '21 nights',
        nights: 21,
        includes: ['Return flights', 'Umrah visa help', '4-star hotels', 'Ground transfers'],
        hotelInfo: '4-star split stay, 12 nights Makkah / 9 Madinah.',
        description: 'Three weeks between the two cities',
        image: '/images/destinations/madinah.jpg',
        recommended: false,
        makkahNights: 12,
        madinahNights: 9,
        stars: 4,
      },
    ]
    await db.Package.bulkCreate(
      packages.map((item) => ({
        ...item,
        flightsIncluded: true,
        active: true,
        origins: JSON.stringify(['LOS', 'ABV', 'KAN', 'PHC']),
        includes: JSON.stringify(item.includes),
      })),
    )
    console.log('Seeded Umrah catalogue')
  }
}
