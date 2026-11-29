```sql
-- Supabase Initial Schema Migration for TAHEN
-- Tables: profiles, destinations, stays, trips, trip_destinations, bookings, wishlists

-- ============================================================================
-- 1. Enable extensions
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 2. Tables
-- ============================================================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS destinations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stays (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  price INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trip_destinations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  destination_id UUID NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (trip_id, destination_id)
);

CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  destination_id UUID REFERENCES destinations(id),
  stay_id UUID REFERENCES stays(id),
  status TEXT NOT NULL DEFAULT 'pending',
  check_in TIMESTAMPTZ NOT NULL,
  check_out TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT bookings_status_check
    CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  CONSTRAINT bookings_dates CHECK (check_out > check_in),
  CONSTRAINT bookings_exactly_one_ref CHECK (
    (destination_id IS NOT NULL AND stay_id IS NULL) OR
    (destination_id IS NULL AND stay_id IS NOT NULL)
  )
);

CREATE TABLE IF NOT EXISTS wishlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  destination_id UUID REFERENCES destinations(id),
  stay_id UUID REFERENCES stays(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT wishlist_single_reference CHECK (
    (destination_id IS NOT NULL AND stay_id IS NULL) OR
    (destination_id IS NULL AND stay_id IS NOT NULL)
  )
);

-- ============================================================================
-- 3. Enable RLS
-- ============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE stays ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 4. RLS Policies
-- ============================================================================

-- Profiles
CREATE POLICY "profiles_owner_select" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "profiles_owner_insert" ON profiles
  FOR INSERT WITH CHECK (id = auth.uid());

CREATE POLICY "profiles_owner_update" ON profiles
  FOR UPDATE USING (id = auth.uid());

-- Destinations
CREATE POLICY "destinations_public_select" ON destinations
  FOR SELECT TO public USING (true);

-- Stays
CREATE POLICY "stays_public_select" ON stays
  FOR SELECT TO public USING (true);

-- Trips
CREATE POLICY "trips_owner_select" ON trips
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "trips_owner_insert" ON trips
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "trips_owner_update" ON trips
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "trips_owner_delete" ON trips
  FOR DELETE USING (user_id = auth.uid());

-- Trip destinations
CREATE POLICY "trip_destinations_owner_select" ON trip_destinations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_id AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY "trip_destinations_owner_insert" ON trip_destinations
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_id AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY "trip_destinations_owner_update" ON trip_destinations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_id AND trips.user_id = auth.uid()
    )
  );

CREATE POLICY "trip_destinations_owner_delete" ON trip_destinations
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM trips
      WHERE trips.id = trip_id AND trips.user_id = auth.uid()
    )
  );

-- Bookings
CREATE POLICY "bookings_owner_select" ON bookings
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "bookings_owner_insert" ON bookings
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND status = 'pending'
  );

-- Wishlists
CREATE POLICY "wishlists_owner_select" ON wishlists
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "wishlists_owner_insert" ON wishlists
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "wishlists_owner_update" ON wishlists
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "wishlists_owner_delete" ON wishlists
  FOR DELETE USING (user_id = auth.uid());

-- ============================================================================
-- 5. Updated-at trigger function
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END
$$ LANGUAGE plpgsql SET search_path = pg_catalog;

-- ============================================================================
-- 6. Updated-at triggers
-- ============================================================================

CREATE TRIGGER trigger_destinations_updated_at
  BEFORE UPDATE ON destinations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_stays_updated_at
  BEFORE UPDATE ON stays
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_trips_updated_at
  BEFORE UPDATE ON trips
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_wishlists_updated_at
  BEFORE UPDATE ON wishlists
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 7. Profile creation trigger
-- ============================================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS
$$
BEGIN
  INSERT INTO public.profiles (
    id, username, full_name, avatar_url, created_at, updated_at
  )
  VALUES (NEW.id, NULL, NULL, NULL, NOW(), NOW());

  RETURN NEW;
END
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================================
-- 8. Indexes
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_destinations_created
  ON destinations(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_stays_destination_id
  ON stays(destination_id);

CREATE INDEX IF NOT EXISTS idx_trips_user_id
  ON trips(user_id);

CREATE INDEX IF NOT EXISTS idx_trip_destinations_trip_id
  ON trip_destinations(trip_id);

CREATE INDEX IF NOT EXISTS idx_trip_destinations_destination_id
  ON trip_destinations(destination_id);

CREATE INDEX IF NOT EXISTS idx_bookings_user_id
  ON bookings(user_id);

CREATE INDEX IF NOT EXISTS idx_bookings_dates
  ON bookings(check_in, check_out);

CREATE INDEX IF NOT EXISTS idx_wishlists_user_id
  ON wishlists(user_id);

-- ============================================================================
-- 9. Wishlist partial unique indexes
-- ============================================================================

CREATE UNIQUE INDEX IF NOT EXISTS idx_wishlists_dest_ref
  ON wishlists(user_id, destination_id)
  WHERE destination_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_wishlists_stay_ref
  ON wishlists(user_id, stay_id)
  WHERE stay_id IS NOT NULL;

-- ============================================================================
-- 10. SQL GRANTS
-- ============================================================================

GRANT SELECT ON destinations TO public;
GRANT SELECT ON stays TO public;

GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON trips TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON trip_destinations TO authenticated;
GRANT SELECT, INSERT ON bookings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON wishlists TO authenticated;

-- ============================================================================
-- END
-- ============================================================================
```




