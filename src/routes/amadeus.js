import {
  amadeusHealth,
  bookFlight,
  bookingBlocked,
  hotelOffers,
  hotelsList,
  nearbyDates,
  priceFlights,
  searchAirports,
  searchFlights,
  seatmaps,
} from '../controllers/amadeus'

module.exports = (app) => {
  app.get('/api/amadeus/health', amadeusHealth)
  app.get('/api/health/amadeus', amadeusHealth)
  app.get('/api/airports', searchAirports)

  app.post('/api/amadeus/search', searchFlights)
  app.post('/api/flights/search', searchFlights)
  app.post('/api/amadeus/price', priceFlights)
  app.post('/api/amadeus/nearby-dates', nearbyDates)
  app.post('/api/amadeus/seatmaps', seatmaps)

  app.get('/api/amadeus/hotels/list', hotelsList)
  app.post('/api/amadeus/hotels/search', hotelOffers)
  app.post('/api/amadeus/hotels/offers', hotelOffers)

  app.post('/api/amadeus/book', bookFlight)
  app.post('/api/amadeus/hotels/book', bookingBlocked)
  app.all('/api/amadeus/orders*', bookingBlocked)
}
