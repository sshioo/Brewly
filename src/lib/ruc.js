const WEIGHTS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]

// Solo detecta números inventados o mal escritos; que el RUC sea de esa persona se revisa en SUNAT.
export function isValidRuc(value) {
  if (!/^(10|15|16|17|20)\d{9}$/.test(value)) return false
  const sum = WEIGHTS.reduce((total, weight, index) => total + weight * Number(value[index]), 0)
  return (11 - (sum % 11)) % 10 === Number(value[10])
}
