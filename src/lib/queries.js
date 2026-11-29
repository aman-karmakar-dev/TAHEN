import { supabase } from './supabase'
import { getImageUrl } from './imageSources'

export async function fetchDestinations() {
  const { data, error } = await supabase
    .from('destinations')
    .select('*')
    .order('name', { ascending: true })

  if (error) throw error
  return data.map((destination) => ({
    ...destination,
    imageUrl: getImageUrl(destination.id),
  }))
}

export async function fetchStays() {
  const { data, error } = await supabase
    .from('stays')
    .select('*')
    .order('title', { ascending: true })

  if (error) throw error
  return data.map((stay) => ({
    ...stay,
    imageUrl: getImageUrl(stay.id),
  }))
}

export function groupStaysByDestination(stays) {
  return stays.reduce((acc, stay) => {
    if (!acc[stay.destination_id]) acc[stay.destination_id] = []
    acc[stay.destination_id].push(stay)
    return acc
  }, {})
}
