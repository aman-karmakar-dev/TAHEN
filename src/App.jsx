import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import DestinationsPage from './pages/DestinationsPage'
import DestinationDetailPage from './pages/DestinationDetailPage'
import StaysPage from './pages/StaysPage'
import PropertyDetailPage from './pages/PropertyDetailPage'
import NotFoundPage from './pages/NotFoundPage'
import BookingReviewPage from './pages/BookingReviewPage'
import BookingConfirmationPage from './pages/BookingConfirmationPage'
import MyTripsPage from './pages/MyTripsPage'
import TripPlannerPage from './pages/TripPlannerPage'
import TripDetailPage from './pages/TripDetailPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="destinations" element={<DestinationsPage />} />
          <Route path="destinations/:destinationId" element={<DestinationDetailPage />} />
          <Route path="stays" element={<StaysPage />} />
          <Route path="stays/:stayId" element={<PropertyDetailPage />} />
          <Route path="booking/review" element={<BookingReviewPage />} />
          <Route path="booking/confirmation/:reference" element={<BookingConfirmationPage />} />
          <Route path="my-trips" element={<MyTripsPage />} />
          <Route path="plan" element={<TripPlannerPage />} />
          <Route path="plan/:tripId" element={<TripDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
