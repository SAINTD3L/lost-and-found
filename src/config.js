// Change this to whatever name your app ends up with
export const APP_NAME = 'Lost@RSU'

// Must match the categories allowed in the database
export const CATEGORIES = [
  { value: 'phone', label: 'Phone', icon: '📱' },
  { value: 'wallet', label: 'Wallet / Purse', icon: '👛' },
  { value: 'id_card', label: 'ID / ATM Card', icon: '🪪' },
  { value: 'book', label: 'Book / Notes', icon: '📚' },
  { value: 'bag', label: 'Bag', icon: '🎒' },
  { value: 'keys', label: 'Keys', icon: '🔑' },
  { value: 'electronics', label: 'Electronics', icon: '🎧' },
  { value: 'other', label: 'Other', icon: '📦' },
]

// Suggestions shown when typing a location
export const CAMPUS_LOCATIONS = [
  // Faculties
  'Faculty of Agriculture',
  'Faculty of Basic Medical Sciences',
  'Faculty of Basic Clinical Sciences',
  'Faculty of Clinical Sciences',
  'Faculty of Engineering',
  'Faculty of Education',
  'Faculty of Environmental Sciences',
  'Faculty of Law',
  'Faculty of Science',
  'Faculty of Administration and Management',
  'Faculty of Communication and Media Studies',
  'Faculty of Humanities',
  'Faculty of Social Sciences',

  // Gates and shuttle parks
  'Main Gate',
  'Main Gate Shuttle Park',
  'Back Gate',
  'Back Gate Shuttle Park',

  // Common places on campus
  'Main Library',
  'ICT Centre',
  'Cafeteria',
  'Hostel',
  'Shopping Complex',
  'Catholic Church',
  'Security Unit',
]