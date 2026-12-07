export const gradeLevels = [
  'Grade R',
  ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`),
] as const

export const provinces = [
  'Eastern Cape',
  'Free State',
  'Gauteng',
  'KwaZulu-Natal',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Northern Cape',
  'Western Cape',
] as const

export const toOptions = (values: readonly string[]) => values.map((value) => ({ label: value, value }))
